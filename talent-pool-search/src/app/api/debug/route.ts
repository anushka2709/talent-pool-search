import { NextResponse } from "next/server";

export async function GET() {
  const results: Record<string, string> = {};

  // Check env vars
  results["NEXT_PUBLIC_SUPABASE_URL"] = process.env.NEXT_PUBLIC_SUPABASE_URL ? "set" : "MISSING";
  results["NEXT_PUBLIC_SUPABASE_ANON_KEY"] = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "set" : "MISSING";
  results["SUPABASE_SERVICE_ROLE_KEY"] = process.env.SUPABASE_SERVICE_ROLE_KEY ? "set" : "MISSING";
  results["GEMINI_API_KEY"] = process.env.GEMINI_API_KEY ? "set" : "MISSING";
  results["GROQ_API_KEY"] = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== "your-groq-api-key" ? "set" : "not-set";
  results["AWS_ACCESS_KEY_ID"] = process.env.AWS_ACCESS_KEY_ID ? "set" : "MISSING";
  results["AWS_SECRET_ACCESS_KEY"] = process.env.AWS_SECRET_ACCESS_KEY ? "set" : "MISSING";
  results["S3_BUCKET_NAME"] = process.env.S3_BUCKET_NAME ? "set" : "MISSING";

  // Test Supabase connection
  try {
    const { getSupabase } = await import("@/lib/supabase");
    const sb = getSupabase();
    const { error } = await sb.from("candidates").select("*", { count: "exact", head: true });
    if (error) {
      const msg = error.message.toLowerCase();
      if (msg.includes("does not exist") || msg.includes("could not find") || msg.includes("relation")) {
        results["supabase_connection"] = "ERROR: 'candidates' table missing — run sql/schema.sql in Supabase SQL Editor";
      } else {
        results["supabase_connection"] = `ERROR: ${error.message}`;
      }
    } else {
      results["supabase_connection"] = "ok";
    }
  } catch (e) {
    results["supabase_connection"] = `EXCEPTION: ${e instanceof Error ? e.message : String(e)}`;
  }

  // Test heuristic extraction
  try {
    const { extractWithHeuristics } = await import("@/services/ai-service");
    const result = extractWithHeuristics("John Doe, Software Engineer with 5 years experience, React, TypeScript, AWS");
    results["heuristic_extraction"] = `ok - skills: ${result.skills.length}, exp: ${result.yearsOfExperience}`;
  } catch (e) {
    results["heuristic_extraction"] = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }

  return NextResponse.json({ status: results });
}
