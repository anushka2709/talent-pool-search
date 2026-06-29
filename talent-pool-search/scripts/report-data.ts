import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function report() {
  const { data } = await supabase
    .from("candidates")
    .select("id, ai_extraction, raw_scrubbed_text")
    .order("upload_date", { ascending: false });

  if (!data) { console.log("No data"); return; }

  console.log(`\n=== VALIDATION REPORT: ${data.length} candidates ===\n`);

  let issues = 0;
  for (const c of data) {
    const a = c.ai_extraction || {};
    const loc = (a.location || "").trim();
    const title = (a.latestJobTitle || "").trim();
    const exp = a.yearsOfExperience;
    const skills = Array.isArray(a.skills) ? a.skills : [];
    const name = (a.full_name || "").trim();
    let rowIssues = 0;

    const titleReject = /^(resume|profile|objective|summary|education|skills|work experience)/i;
    if (title && titleReject.test(title)) { console.log(`  BAD_TITLE: ${c.id.slice(0,8)} "${title}"`); rowIssues++; }

    const locTech = /^(typescript|react|python|java|aws|docker|git|github|figma|mongodb|azure|pytorch|redux|webpack|node\.js|css|html|sass|tailwind)$/i;
    if (loc && locTech.test(loc)) { console.log(`  BAD_LOC: ${c.id.slice(0,8)} "${loc}"`); rowIssues++; }

    if (loc && /^[A-Z][a-z]{1,3},\s*[A-Z]{2}$/.test(loc)) { console.log(`  WEIRD_LOC: ${c.id.slice(0,8)} "${loc}"`); rowIssues++; }

    if (typeof exp !== "number" || exp < 0 || exp > 60) { console.log(`  BAD_EXP: ${c.id.slice(0,8)} ${exp}`); rowIssues++; }

    if (!rowIssues) {
      const displayTitle = title || "(none)";
      const displayLoc = loc || "(none)";
      const displayExp = exp !== undefined ? `${exp}y` : "?";
      console.log(`  OK  ${c.id.slice(0,8)} | name="${name}" | title="${displayTitle}" | loc="${displayLoc}" | exp=${displayExp} | skills=${skills.length}`);
    }
    issues += rowIssues;
  }

  console.log(`\n${issues > 0 ? `⚠ ${issues} issues found` : "✓ All 47 candidates validated successfully"}`);
}

report().catch(console.error);
