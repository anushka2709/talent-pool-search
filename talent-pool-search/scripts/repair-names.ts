import { createClient } from "@supabase/supabase-js";
import { isValidPersonName, extractNameFromRawText } from "../src/lib/name-validator";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface CandidateRecord {
  id: string;
  contact_info: { name?: string | null };
  raw_scrubbed_text: string;
  filename: string;
}

async function repairNames(): Promise<void> {
  console.log("Fetching all candidates...");

  const { data, error } = await supabase
    .from("candidates")
    .select("id, contact_info, raw_scrubbed_text, filename")
    .order("upload_date", { ascending: false });

  if (error) {
    console.error("Failed to fetch candidates:", error.message);
    process.exit(1);
  }

  const candidates = data as unknown as CandidateRecord[];
  console.log(`Found ${candidates.length} candidates to check\n`);

  let updated = 0;
  let skipped = 0;
  let unchanged = 0;

  for (const candidate of candidates) {
    const currentName = candidate.contact_info?.name ?? null;
    const rawText = candidate.raw_scrubbed_text;

    // Validate current name
    if (currentName && isValidPersonName(currentName)) {
      console.log(`  KEEP  ${candidate.id.slice(0, 8)} | "${currentName}" — valid, skipping`);
      unchanged++;
      continue;
    }

    // Try to extract a better name from raw text
    const extractedName = extractNameFromRawText(rawText);

    if (extractedName && isValidPersonName(extractedName)) {
      const { error: updateError } = await supabase
        .from("candidates")
        .update({
          contact_info: { ...candidate.contact_info, name: extractedName },
        })
        .eq("id", candidate.id);

      if (updateError) {
        console.error(`  ERROR ${candidate.id.slice(0, 8)} | "${currentName}" -> "${extractedName}" — ${updateError.message}`);
      } else {
        console.log(`  FIX   ${candidate.id.slice(0, 8)} | "${currentName || "(empty)"}" -> "${extractedName}"`);
        updated++;
      }
    } else {
      // Set to null
      const { error: updateError } = await supabase
        .from("candidates")
        .update({
          contact_info: { ...candidate.contact_info, name: null },
        })
        .eq("id", candidate.id);

      if (updateError) {
        console.error(`  ERROR ${candidate.id.slice(0, 8)} | Could not set null — ${updateError.message}`);
      } else {
        console.log(`  NULL  ${candidate.id.slice(0, 8)} | "${currentName || "(empty)"}" -> null (no valid name found)`);
        updated++;
      }
    }
  }

  console.log(`\nDone. ${updated} updated, ${unchanged} valid, ${skipped} skipped.`);
}

repairNames().catch((err) => {
  console.error("Script failed:", err);
  process.exit(1);
});
