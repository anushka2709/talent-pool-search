import { getSupabase, getSupabaseAdmin } from "@/lib/supabase";
import type { Candidate, CandidateRow, CandidateFilters } from "@/types";

function sanitizeSearchText(text: string): string {
  return text.replace(/[^\w\s\-.,@]/g, " ").replace(/\s+/g, " ").trim();
}

export async function getCandidates(
  filters: CandidateFilters,
  page: number = 1,
  pageSize: number = 10,
  sortBy: string = "upload_date",
  sortOrder: "asc" | "desc" = "desc"
) {
  const supabase = getSupabase();
  let query = supabase
    .from("candidates")
    .select("*", { count: "exact" });

  if (filters.skill) {
    query = query.contains("ai_extraction", { skills: [filters.skill] });
  }

  if (filters.minExperience !== undefined) {
    query = query.gte("ai_extraction->>yearsOfExperience", filters.minExperience);
  }

  if (filters.maxExperience !== undefined) {
    query = query.lte("ai_extraction->>yearsOfExperience", filters.maxExperience);
  }

  if (filters.location) {
    query = query.ilike("ai_extraction->>location", `%${filters.location}%`);
  }

  if (filters.search) {
    const sanitized = sanitizeSearchText(filters.search);
    if (sanitized) {
      query = query.textSearch("raw_scrubbed_text", sanitized, {
        type: "plain",
        config: "english",
      });
    }
  }

  const offset = (page - 1) * pageSize;
  const sortColumn =
    sortBy === "name"
      ? "contact_info->>name"
      : sortBy === "years_of_experience"
        ? "ai_extraction->>yearsOfExperience"
        : "upload_date";

  query = query.order(sortColumn, { ascending: sortOrder === "asc" });
  query = query.range(offset, offset + pageSize - 1);

  const { data, error, count } = await query;

  if (error) throw error;

  const rows: CandidateRow[] = (data || []).map((c) => {
    const ci = c.contact_info as { name?: string | null } | null;
    const ae = c.ai_extraction as { latestJobTitle?: string; yearsOfExperience?: number; location?: string; skills?: string[] } | null;
    return {
      id: c.id as string,
      name: ci?.name ?? null,
      latest_job_title: ae?.latestJobTitle || "",
      years_of_experience: ae?.yearsOfExperience || 0,
      location: ae?.location || "",
      skills: ae?.skills || [],
      upload_date: c.upload_date as string,
    };
  });

  return {
    data: rows,
    total: count || 0,
    page,
    pageSize,
    totalPages: Math.ceil((count || 0) / pageSize),
  };
}

export async function getCandidateById(id: string): Promise<Candidate | null> {
  const { data, error } = await getSupabase()
    .from("candidates")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as unknown as Candidate;
}

export interface CreateCandidatePayload {
  contact_info: object;
  ai_extraction: object;
  raw_scrubbed_text: string;
  filename: string;
  s3_key: string | null;
  upload_date: string;
}

export async function createCandidate(payload: CreateCandidatePayload): Promise<string> {
  const supabaseAdmin = getSupabaseAdmin();

  const dbg = { ...payload, contact_info: "[object]", ai_extraction: "[object]", raw_scrubbed_text: `[${payload.raw_scrubbed_text.length} chars]` };
  console.log(JSON.stringify({ ts: new Date().toISOString(), level: "info", label: "candidate-service-insert", ...dbg }));

  const { data, error } = await supabaseAdmin
    .from("candidates")
    .insert({
      contact_info: payload.contact_info,
      ai_extraction: payload.ai_extraction,
      raw_scrubbed_text: payload.raw_scrubbed_text,
      filename: payload.filename,
      s3_key: payload.s3_key,
      upload_date: payload.upload_date,
    })
    .select("id, s3_key, filename, upload_date")
    .single();

  if (error) {
    console.error(JSON.stringify({ ts: new Date().toISOString(), level: "error", label: "candidate-service-insert-error", error: error.message, details: error.details, hint: error.hint }));
    const msg = error.message.toLowerCase();
    if (msg.includes("does not exist") || msg.includes("relation") || msg.includes("not found") || msg.includes("could not find")) {
      throw new Error(`Supabase 'candidates' table does not exist. Run the SQL schema from sql/schema.sql in your Supabase dashboard SQL Editor.`);
    }
    throw new Error(`Database error: ${error.message}`);
  }

  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    level: "info",
    label: "candidate-service-insert-result",
    id: data.id,
    s3_key: data.s3_key,
    filename: data.filename,
    upload_date: data.upload_date,
  }));

  return data.id;
}

export async function deleteCandidate(id: string): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("candidates")
    .delete()
    .eq("id", id);

  if (error) throw new Error(`Failed to delete candidate: ${error.message}`);
}

export async function bulkDeleteCandidates(ids: string[]): Promise<void> {
  const { error } = await getSupabaseAdmin()
    .from("candidates")
    .delete()
    .in("id", ids);

  if (error) throw new Error(`Failed to bulk delete: ${error.message}`);
}
