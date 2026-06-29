import { createClient } from "@supabase/supabase-js";
import { extractWithAI, extractWithHeuristics } from "../src/services/ai-service";
import { validateExtraction } from "../src/lib/extraction-validator";
import { isValidPersonName } from "../src/lib/name-validator";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface CandidateRecord {
  id: string;
  contact_info: { name?: string | null };
  ai_extraction: {
    full_name?: string;
    skills?: string[];
    yearsOfExperience?: number;
    latestJobTitle?: string;
    location?: string;
    summary?: string;
  };
  raw_scrubbed_text: string;
  filename: string;
}

async function reprocessExtractions(): Promise<void> {
  console.log("Fetching all candidates...");

  const { data, error } = await supabase
    .from("candidates")
    .select("id, contact_info, ai_extraction, raw_scrubbed_text, filename")
    .order("upload_date", { ascending: false });

  if (error) {
    console.error("Failed to fetch candidates:", error.message);
    process.exit(1);
  }

  const candidates = data as unknown as CandidateRecord[];
  console.log(`Found ${candidates.length} candidates to reprocess\n`);

  let updated = 0;
  let unchanged = 0;
  let failed = 0;

  for (const candidate of candidates) {
    const rawText = candidate.raw_scrubbed_text;
    const oldExtraction = candidate.ai_extraction;

    if (!rawText || rawText.trim().length < 10) {
      console.log(`  SKIP  ${candidate.id.slice(0, 8)} | no scrubbed text available`);
      unchanged++;
      continue;
    }

    try {
      let newExtraction;
      try {
        newExtraction = await extractWithAI(rawText);
      } catch {
        newExtraction = extractWithHeuristics(rawText);
      }

      newExtraction = validateExtraction(newExtraction);

      const existingName = oldExtraction?.full_name || "";
      if (existingName && isValidPersonName(existingName)) {
        newExtraction.full_name = existingName;
      } else if (candidate.contact_info?.name && isValidPersonName(candidate.contact_info.name)) {
        newExtraction.full_name = candidate.contact_info.name;
      }

      if (!newExtraction.full_name && existingName) {
        newExtraction.full_name = existingName;
      }

      const hasChanges =
        (newExtraction.latestJobTitle || "") !== (oldExtraction?.latestJobTitle || "") ||
        (newExtraction.location || "") !== (oldExtraction?.location || "") ||
        newExtraction.yearsOfExperience !== (oldExtraction?.yearsOfExperience || 0) ||
        JSON.stringify(newExtraction.skills || []) !== JSON.stringify(oldExtraction?.skills || []) ||
        (newExtraction.summary || "") !== (oldExtraction?.summary || "") ||
        (newExtraction.full_name || "") !== (oldExtraction?.full_name || "");

      if (!hasChanges) {
        console.log(`  SAME  ${candidate.id.slice(0, 8)} | "${newExtraction.latestJobTitle || "(none)"}" — no changes`);
        unchanged++;
        continue;
      }

      const { error: updateError } = await supabase
        .from("candidates")
        .update({ ai_extraction: newExtraction })
        .eq("id", candidate.id);

      if (updateError) {
        console.error(`  ERROR ${candidate.id.slice(0, 8)} | ${updateError.message}`);
        failed++;
        continue;
      }

      const changes: string[] = [];
      if ((newExtraction.latestJobTitle || "") !== (oldExtraction?.latestJobTitle || "")) {
        changes.push(`title: "${oldExtraction?.latestJobTitle || "(empty)"}" -> "${newExtraction.latestJobTitle || "(empty)"}"`);
      }
      if ((newExtraction.location || "") !== (oldExtraction?.location || "")) {
        changes.push(`location: "${oldExtraction?.location || "(empty)"}" -> "${newExtraction.location || "(empty)"}"`);
      }
      if (newExtraction.yearsOfExperience !== (oldExtraction?.yearsOfExperience || 0)) {
        changes.push(`exp: ${oldExtraction?.yearsOfExperience || 0} -> ${newExtraction.yearsOfExperience}`);
      }
      if (JSON.stringify(newExtraction.skills || []) !== JSON.stringify(oldExtraction?.skills || [])) {
        changes.push(`skills: ${(oldExtraction?.skills || []).length} -> ${newExtraction.skills.length}`);
      }
      if ((newExtraction.summary || "") !== (oldExtraction?.summary || "")) {
        changes.push(`summary updated`);
      }

      console.log(`  FIX   ${candidate.id.slice(0, 8)} | ${changes.join("; ")}`);
      updated++;
    } catch (err) {
      console.error(`  ERROR ${candidate.id.slice(0, 8)} | exception: ${err instanceof Error ? err.message : String(err)}`);
      failed++;
    }
  }

  console.log(`\nDone. ${updated} updated, ${unchanged} unchanged, ${failed} failed.`);
}

reprocessExtractions().catch((err) => {
  console.error("Script failed:", err);
  process.exit(1);
});
