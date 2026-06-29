import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env.local") });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function verify() {
  const { data, error } = await supabase
    .from("candidates")
    .select("id, ai_extraction")
    .order("upload_date", { ascending: false });

  if (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }

  console.log(`Total candidates: ${data.length}\n`);

  let cleanCount = 0;
  let dirtyCount = 0;

  for (const c of data) {
    const a = c.ai_extraction || {};
    const loc = (a.location || "").trim();
    const title = (a.latestJobTitle || "").trim();
    const issues: string[] = [];

    if (/^(typescript|react|python|java|aws|docker|git|github|figma|mongodb|azure|pytorch|redux|webpack|node\.?js|css|html|sass|tailwind)$/i.test(loc))
      issues.push(`BAD_LOCATION: "${loc}"`);

    if (/^[A-Z][a-z]{1,3},\s*[A-Z]{2}$/.test(loc))
      issues.push(`WEIRD_LOCATION: "${loc}"`);

    if (loc && /^(resume|profile|objective|summary|education|skills|work experience)/i.test(title))
      issues.push(`BAD_TITLE: "${title}"`);

    if (typeof a.yearsOfExperience !== "number" || isNaN(a.yearsOfExperience) || a.yearsOfExperience < 0 || a.yearsOfExperience > 60)
      issues.push(`INVALID_EXP: ${a.yearsOfExperience}`);

    if (issues.length > 0) {
      console.log(`✗ ${c.id.slice(0, 8)} | ${issues.join(" | ")}`);
      dirtyCount++;
    } else {
      cleanCount++;
    }
  }

  console.log(`\n${cleanCount} clean, ${dirtyCount} with issues`);
}

verify().catch((err) => {
  console.error("Script failed:", err);
  process.exit(1);
});
