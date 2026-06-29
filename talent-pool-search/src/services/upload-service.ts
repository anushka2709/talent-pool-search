import { parseResumeText } from "./resume-parser";
import { extractContactInfo, scrubPII } from "./pii-scrubber";
import { extractWithAI, extractWithHeuristics } from "./ai-service";
import { createCandidate, getCandidateById } from "./candidate-service";
import { uploadToS3, type S3UploadResult } from "@/lib/s3";
import { uploadFileSchema } from "@/utils/validation";
import { isValidPersonName, extractNameFromRawText } from "@/lib/name-validator";
import { validateExtraction } from "@/lib/extraction-validator";
import type { AIExtraction, ContactInfo } from "@/types";

export interface UploadResult {
  success: boolean;
  candidateId?: string;
  filename: string;
  error?: string;
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function log(label: string, data: Record<string, unknown>): void {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level: "info", label, ...data }));
}

function logError(label: string, data: Record<string, unknown>): void {
  console.error(JSON.stringify({ ts: new Date().toISOString(), level: "error", label, ...data }));
}

export async function processResumeUpload(
  buffer: Buffer,
  filename: string,
  mimetype: string
): Promise<UploadResult> {
  const safeFilename = sanitizeFilename(filename);

  try {
    // 1. Validate
    const parsed = uploadFileSchema.safeParse({ filename: safeFilename, size: buffer.length, mimetype });
    if (!parsed.success) {
      return { success: false, filename: safeFilename, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    // 2. Parse resume text
    let rawText: string;
    try {
      rawText = await parseResumeText(buffer, mimetype);
    } catch (err) {
      return { success: false, filename: safeFilename, error: `Failed to parse resume: ${err instanceof Error ? err.message : String(err)}` };
    }

    // 3. Extract preliminary contact info & scrub PII
    const preliminaryContact = extractContactInfo(rawText);
    const scrubbedText = scrubPII(rawText);

    // 4. AI extraction with guaranteed fallback
    let aiExtraction: AIExtraction;
    try {
      aiExtraction = await extractWithAI(scrubbedText);
    } catch {
      aiExtraction = extractWithHeuristics(scrubbedText);
    }

    // 4a. Validate all structured fields
    aiExtraction = validateExtraction(aiExtraction);
    console.log(JSON.stringify({
      ts: new Date().toISOString(),
      level: "info",
      label: "extraction-validated",
      filename: safeFilename,
      latestJobTitle: aiExtraction.latestJobTitle || null,
      location: aiExtraction.location || null,
      yearsOfExperience: aiExtraction.yearsOfExperience,
      skills: aiExtraction.skills,
    }));

    // 5. Extract name with validation chain
    let resolvedName: string | null = null;

    // Priority 1: AI-extracted full_name, validated
    if (isValidPersonName(aiExtraction.full_name)) {
      resolvedName = aiExtraction.full_name.trim();
      log("name-source", { filename: safeFilename, source: "ai", name: resolvedName });
    }

    // Priority 2: Heuristic extraction from raw text (handles ALL CAPS, email, LinkedIn)
    if (!resolvedName) {
      const extracted = extractNameFromRawText(rawText);
      if (extracted) {
        resolvedName = extracted;
        log("name-source", { filename: safeFilename, source: "heuristic", name: resolvedName });
      }
    }

    // Priority 3: Regex-based name from PII scrubber
    if (!resolvedName && isValidPersonName(preliminaryContact.name)) {
      resolvedName = preliminaryContact.name;
      log("name-source", { filename: safeFilename, source: "regex", name: resolvedName });
    }

    log("name-resolution", {
      filename: safeFilename,
      resolved: resolvedName ?? null,
      ai_name: aiExtraction.full_name || null,
      heuristic_name: extractNameFromRawText(rawText) || null,
      regex_name: preliminaryContact.name || null,
    });

    // Build final contact_info with resolved name
    const contactInfo: ContactInfo = {
      ...preliminaryContact,
      name: resolvedName,
    };

    // 6. S3 upload
    let s3Result: S3UploadResult | null = null;
    if (process.env.S3_BUCKET_NAME && process.env.AWS_ACCESS_KEY_ID) {
      try {
        s3Result = await uploadToS3(buffer, safeFilename, mimetype);
        log("s3-upload-result", {
          filename: safeFilename,
          key: s3Result?.key ?? null,
          bucket: s3Result?.bucket ?? null,
        });
      } catch (s3Error) {
        logError("s3-upload-failed", {
          filename: safeFilename,
          error: s3Error instanceof Error ? s3Error.message : String(s3Error),
        });
      }
    }

    // 7. Save to database
    const insertPayload = {
      contact_info: contactInfo,
      ai_extraction: aiExtraction,
      raw_scrubbed_text: scrubbedText,
      filename: safeFilename,
      s3_key: s3Result?.key ?? null,
      upload_date: new Date().toISOString(),
    };

    log("db-insert-payload", {
      filename: safeFilename,
      contact_name: contactInfo.name ?? null,
      s3_key: insertPayload.s3_key,
    });

    const candidateId = await createCandidate(insertPayload);

    // 8. Verify the insert by reading back the row
    try {
      const saved = await getCandidateById(candidateId);
      log("db-insert-verified", {
        candidateId,
        filename: safeFilename,
        stored_name: (saved?.contact_info as { name?: string } | null)?.name ?? null,
        s3_key_stored: saved?.s3_key ?? null,
      });
    } catch (verifyErr) {
      logError("db-verify-failed", {
        candidateId,
        error: verifyErr instanceof Error ? verifyErr.message : String(verifyErr),
      });
    }

    return { success: true, candidateId, filename: safeFilename };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logError("upload-unexpected-error", { filename: safeFilename, error: message });
    return { success: false, filename: safeFilename, error: message };
  }
}
