"use client";

import { useRouter } from "next/navigation";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { CandidateRow } from "@/types";
import { formatDate } from "@/lib/utils";
import { User, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface CandidateTableProps {
  candidates: CandidateRow[];
  isLoading: boolean;
  selectedIds: string[];
  onSelect: (id: string) => void;
  onSelectAll: () => void;
}

function EmptyState() {
  return (
    <div className="text-center py-16 stagger-children">
      <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-gradient-to-br from-muted/50 to-muted/30 flex items-center justify-center ring-1 ring-border/20">
        <User className="h-9 w-9 text-muted-foreground/30" />
      </div>
      <p className="text-lg font-medium text-foreground/80 mb-1">No candidates found</p>
      <p className="text-sm text-muted-foreground/60 max-w-sm mx-auto mb-6">
        Try adjusting your filters or upload some resumes to get started.
      </p>
      <Link href="/upload">
        <Button variant="default" size="sm" className="gap-2">
          <Upload className="h-4 w-4" />
          Upload Resumes
        </Button>
      </Link>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function CandidateTable({ candidates, isLoading, selectedIds, onSelect, onSelectAll }: CandidateTableProps) {
  const router = useRouter();

  if (isLoading) return <LoadingState />;
  if (candidates.length === 0) return <EmptyState />;

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-border/15 bg-card/30">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10">
                <Checkbox
                  checked={selectedIds.length === candidates.length && candidates.length > 0}
                  onCheckedChange={onSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Latest Job Title</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead className="hidden lg:table-cell">Location</TableHead>
              <TableHead className="hidden xl:table-cell">Skills</TableHead>
              <TableHead className="hidden sm:table-cell">Upload Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {candidates.map((candidate, idx) => (
              <TableRow
                key={candidate.id}
                className="cursor-pointer transition-all duration-200 hover:bg-accent/20 group border-b border-border/5 last:border-b-0"
                onClick={() => router.push(`/candidates/${candidate.id}`)}
              >
                <TableCell onClick={(e) => e.stopPropagation()} className="py-4">
                  <Checkbox
                    checked={selectedIds.includes(candidate.id)}
                    onCheckedChange={() => onSelect(candidate.id)}
                    aria-label={`Select ${candidate.name || "candidate"}`}
                  />
                </TableCell>
                <TableCell className="font-medium py-4">
                      <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center size-8 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 text-primary text-xs font-semibold shrink-0 ring-1 ring-primary/10">
                      {candidate.name ? candidate.name.charAt(0).toUpperCase() : "?"}
                    </div>
                    <span className="group-hover:text-primary transition-colors duration-200">{candidate.name || "Name unavailable"}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground/70 py-4">
                  {candidate.latest_job_title || "—"}
                </TableCell>
                <TableCell className="py-4">
                  <Badge variant="secondary" className="text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {candidate.years_of_experience}y
                  </Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell text-muted-foreground/70 py-4">
                  {candidate.location || "—"}
                </TableCell>
                <TableCell className="hidden xl:table-cell py-4">
                  <div className="flex flex-wrap gap-1">
                    {candidate.skills.slice(0, 3).map((skill) => {
                      const variants = ["secondary", "cyan", "purple", "success"] as const;
                      const idx = candidate.skills.indexOf(skill) % variants.length;
                      return (
                        <Badge key={skill} variant={variants[idx]} className="text-[11px] font-normal rounded-full">
                          {skill}
                        </Badge>
                      );
                    })}
                    {candidate.skills.length > 3 && (
                      <Badge variant="outline" className="text-[11px] font-normal rounded-full">
                        +{candidate.skills.length - 3}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell text-muted-foreground/50 text-sm py-4">
                  {formatDate(candidate.upload_date)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
