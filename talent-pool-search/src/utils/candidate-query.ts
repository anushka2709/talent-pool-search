import type { CandidateFilters } from "@/types";

export interface BuildQueryOptions {
  filters: CandidateFilters;
  page: number;
  pageSize: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}

export function buildCandidateQuery(options: BuildQueryOptions): string {
  const { filters, page, pageSize, sortBy, sortOrder } = options;
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null) continue;
    if (typeof value === "number" && !Number.isFinite(value)) continue;
    if (typeof value === "string" && value.trim() === "") continue;
    params.set(key, String(value));
  }

  if (Number.isFinite(page) && page >= 1) {
    params.set("page", String(page));
  }

  if (Number.isFinite(pageSize) && pageSize >= 1) {
    params.set("pageSize", String(pageSize));
  }

  if (sortBy) {
    params.set("sortBy", sortBy);
  }

  if (sortOrder === "asc" || sortOrder === "desc") {
    params.set("sortOrder", sortOrder);
  }

  return params.toString();
}
