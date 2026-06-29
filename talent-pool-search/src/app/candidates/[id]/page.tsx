"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { CandidateProfileView } from "@/components/candidates/CandidateProfileView";
import { useCandidate } from "@/hooks/useCandidates";
import { ArrowLeft } from "lucide-react";

export default function CandidateProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const { data: candidate, isLoading, error } = useCandidate(id);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <Link
        href="/candidates"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-all duration-200 group px-3 py-1.5 -ml-3 rounded-lg hover:bg-accent/30"
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
        Back to candidates
      </Link>

      <CandidateProfileView
        candidate={candidate}
        isLoading={isLoading}
        error={error}
      />
    </div>
  );
}
