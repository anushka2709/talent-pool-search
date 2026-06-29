

export const SORTABLE_FIELDS = [
  "upload_date",
  "name",
  "years_of_experience",
] as const;

export const SORT_ORDERS = ["asc", "desc"] as const;
export const MAX_PAGE_SIZE = 100;

export interface ParsedCandidateQuery {
  skill?: string;
  search?: string;
  location?: string;
  education?: string;
  company?: string;
  availability?: string;
  salaryRange?: string;
  minExperience?: number;
  maxExperience?: number;
  page: number;
  pageSize: number;
  sortBy: "upload_date" | "name" | "years_of_experience";
  sortOrder: "asc" | "desc";
}

export interface ValidationIssue {
  field: string;
  message: string;
}

function nonEmptyString(val: unknown): string | undefined {
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed || undefined;
}

function safePositiveNumber(val: unknown): number | undefined {
  if (val === undefined || val === null) return undefined;
  const str = typeof val === "number" ? String(val) : String(val).trim();
  if (str === "") return undefined;
  if (!/^\d+(\.\d+)?$/.test(str)) return undefined;
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) return undefined;
  return num;
}

function safePositiveInt(val: unknown): number | undefined {
  if (val === undefined || val === null) return undefined;
  const str = typeof val === "number" ? String(val) : String(val).trim();
  if (str === "") return undefined;
  if (!/^[1-9]\d*$/.test(str)) return undefined;
  const num = Number(str);
  if (!Number.isFinite(num) || num < 1) return undefined;
  return num;
}

export function validateCandidateQuery(
  raw: Record<string, string | undefined>
): { value: ParsedCandidateQuery; errors: ValidationIssue[] } {
  const errors: ValidationIssue[] = [];

  const skill = nonEmptyString(raw.skill);
  const search = nonEmptyString(raw.search);
  const location = nonEmptyString(raw.location);
  const education = nonEmptyString(raw.education);
  const company = nonEmptyString(raw.company);
  const availability = nonEmptyString(raw.availability);
  const salaryRange = nonEmptyString(raw.salaryRange);

  const minExperience = safePositiveNumber(raw.minExperience);
  if (raw.minExperience !== undefined && raw.minExperience !== "" && minExperience === undefined) {
    errors.push({ field: "minExperience", message: "minExperience must be a valid non-negative number" });
  }

  const maxExperience = safePositiveNumber(raw.maxExperience);
  if (raw.maxExperience !== undefined && raw.maxExperience !== "" && maxExperience === undefined) {
    errors.push({ field: "maxExperience", message: "maxExperience must be a valid non-negative number" });
  }

  const page = safePositiveInt(raw.page);
  if (raw.page !== undefined && raw.page !== "" && page === undefined) {
    errors.push({ field: "page", message: "page must be a valid positive integer" });
  }

  const pageSizeRaw = safePositiveInt(raw.pageSize);
  if (raw.pageSize !== undefined && raw.pageSize !== "" && pageSizeRaw === undefined) {
    errors.push({ field: "pageSize", message: "pageSize must be a valid positive integer" });
  }

  const sortBy = validateSortBy(raw.sortBy);
  const sortOrder = validateSortOrder(raw.sortOrder);

  return {
    value: {
      skill,
      search,
      location,
      education,
      company,
      availability,
      salaryRange,
      minExperience,
      maxExperience,
      page: page ?? 1,
      pageSize: pageSizeRaw ? Math.min(pageSizeRaw, MAX_PAGE_SIZE) : 10,
      sortBy,
      sortOrder,
    },
    errors,
  };
}

function validateSortBy(val: unknown): "upload_date" | "name" | "years_of_experience" {
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (lower === "name") return "name";
    if (lower === "years_of_experience") return "years_of_experience";
  }
  return "upload_date";
}

function validateSortOrder(val: unknown): "asc" | "desc" {
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (lower === "asc") return "asc";
  }
  return "desc";
}
