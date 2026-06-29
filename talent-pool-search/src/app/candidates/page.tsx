"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CandidateFilters } from "@/components/candidates/CandidateFilters";
import { CandidateTable } from "@/components/candidates/CandidateTable";
import { StatisticsDashboard } from "@/components/candidates/StatisticsDashboard";
import { Pagination } from "@/components/Pagination";
import { useCandidates, useBulkDelete } from "@/hooks/useCandidates";
import { CandidateFilters as Filters } from "@/types";
import { Trash2, Download, Search } from "lucide-react";
import { toast } from "sonner";

export default function CandidatesPage() {
  const [filters, setFilters] = useState<Filters>({});
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const pageSize = 10;

  const { data, isLoading } = useCandidates(filters, page, pageSize);
  const bulkDelete = useBulkDelete();

  const candidates = data?.data || [];
  const totalPages = data?.totalPages || 1;

  const handleApplyFilters = useCallback((newFilters: Filters) => {
    setFilters(newFilters);
    setPage(1);
    setSelectedIds([]);
  }, []);

  const handleSelect = (id: string) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const handleSelectAll = () => {
    if (selectedIds.length === candidates.length) setSelectedIds([]);
    else setSelectedIds(candidates.map((c) => c.id));
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    try {
      await bulkDelete.mutateAsync(selectedIds);
      toast.success(`${selectedIds.length} candidate(s) deleted`);
      setSelectedIds([]);
    } catch {
      toast.error("Failed to delete candidates");
    }
  };

  const handleExportCSV = () => {
    const headers = ["Name", "Latest Job Title", "Experience", "Location", "Skills", "Upload Date"];
    const rows = candidates.map((c) => [
      c.name || "", c.latest_job_title, String(c.years_of_experience), c.location, c.skills.join("; "), c.upload_date,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "candidates.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center space-y-4 pt-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/[0.08] border border-primary/[0.15] text-xs font-medium text-primary">
          <Search className="h-3 w-3" />
          Talent Pool
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          <span className="text-foreground">Browse</span>{" "}
          <span className="bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] bg-clip-text text-transparent">Candidates</span>
        </h1>
        <p className="text-muted-foreground/60 max-w-md mx-auto text-base leading-relaxed">
          Search and filter through your talent pool
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div />
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button variant="destructive" size="sm" onClick={handleBulkDelete} disabled={bulkDelete.isPending} className="press-effect">
              <Trash2 className="h-4 w-4 mr-1" />
              Delete ({selectedIds.length})
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="press-effect">
            <Download className="h-4 w-4 mr-1" />
            Export CSV
          </Button>
        </div>
      </div>

      <StatisticsDashboard candidates={candidates} />

      <Card className="overflow-hidden shadow-lg rounded-2xl">
        <div className="h-1 bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)]" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <Search className="h-4 w-4 text-primary" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CandidateFilters onApply={handleApplyFilters} currentFilters={filters} />
        </CardContent>
      </Card>

      <Card className="shadow-lg rounded-2xl">
        <CardContent className="pt-6">
          <CandidateTable
            candidates={candidates}
            isLoading={isLoading}
            selectedIds={selectedIds}
            onSelect={handleSelect}
            onSelectAll={handleSelectAll}
          />
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}
