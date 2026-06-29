"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CandidateFilters, PaginatedResponse, CandidateRow, Candidate } from "@/types";
import { buildCandidateQuery } from "@/utils/candidate-query";

async function fetchCandidates(
  filters: CandidateFilters,
  page: number = 1,
  pageSize: number = 10,
  sortBy: string = "upload_date",
  sortOrder: "asc" | "desc" = "desc"
): Promise<PaginatedResponse<CandidateRow>> {
  const qs = buildCandidateQuery({ filters, page, pageSize, sortBy, sortOrder });
  const res = await fetch(`/api/candidates?${qs}`);
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message || `Failed to fetch candidates (${res.status})`);
  }
  return res.json();
}

async function fetchCandidate(id: string): Promise<Candidate> {
  const res = await fetch(`/api/candidates/${id}`);
  if (!res.ok) throw new Error("Failed to fetch candidate");
  return res.json();
}

export function useCandidates(
  filters: CandidateFilters,
  page: number = 1,
  pageSize: number = 10,
  sortBy: string = "upload_date",
  sortOrder: "asc" | "desc" = "desc"
) {
  return useQuery({
    queryKey: ["candidates", filters, page, pageSize, sortBy, sortOrder],
    queryFn: () => fetchCandidates(filters, page, pageSize, sortBy, sortOrder),
  });
}

export function useCandidate(id: string) {
  return useQuery({
    queryKey: ["candidate", id],
    queryFn: () => fetchCandidate(id),
    enabled: !!id,
  });
}

export function useBulkDelete() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (ids: string[]) => {
      const res = await fetch("/api/candidates", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) throw new Error("Failed to delete candidates");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
    },
  });
}
