"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Mail, Phone, ExternalLink, MapPin, Briefcase, Clock, User, FileText } from "lucide-react";
import { Candidate } from "@/types";
import { formatDate } from "@/lib/utils";

interface CandidateProfileViewProps {
  candidate: Candidate | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function CandidateProfileView({ candidate, isLoading, error }: CandidateProfileViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-12 w-72 rounded-xl" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <Alert variant="destructive" className="border-destructive/20 bg-destructive/5">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          {error?.message || "Candidate not found"}
        </AlertDescription>
      </Alert>
    );
  }

  const { contact_info, ai_extraction } = candidate;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-5 p-6 rounded-2xl bg-card/40 backdrop-blur-sm border border-border/10 shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] flex items-center justify-center shadow-lg shadow-primary/25 shrink-0">
          <User className="h-7 w-7 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{contact_info.name || "Name unavailable"}</h1>
          <p className="text-muted-foreground/70 mt-0.5">{ai_extraction.latestJobTitle}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 stagger-children">
        <Card className="overflow-hidden shadow-md">
          <div className="h-0.5 bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)]" />
          <CardHeader>
            <CardTitle className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider">
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {contact_info.email && (
              <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
                <Mail className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <span className="truncate">{contact_info.email}</span>
              </div>
            )}
            {contact_info.phone && (
              <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
                <Phone className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <span>{contact_info.phone}</span>
              </div>
            )}
            {contact_info.linkedinUrl && (
              <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
                <ExternalLink className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <a href={contact_info.linkedinUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">
                  {contact_info.linkedinUrl}
                </a>
              </div>
            )}
            {contact_info.githubUrl && (
              <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
                <ExternalLink className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <a href={contact_info.githubUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline truncate">
                  {contact_info.githubUrl}
                </a>
              </div>
            )}
            {ai_extraction.location && (
              <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
                <MapPin className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                <span>{ai_extraction.location}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden shadow-md">
          <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-emerald-400" />
          <CardHeader>
            <CardTitle className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider">
              Professional Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
              <Briefcase className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              <span className="font-medium">{ai_extraction.latestJobTitle}</span>
            </div>
            <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
              <Clock className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              <span>{ai_extraction.yearsOfExperience} years of experience</span>
            </div>
            <div className="flex items-center gap-3 text-sm p-3 rounded-xl bg-muted/20 ring-1 ring-border/10 hover:bg-muted/30 transition-colors">
              <MapPin className="h-4 w-4 text-muted-foreground/40 shrink-0" />
              <span>{ai_extraction.location || "Not specified"}</span>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-muted-foreground/50 mb-2.5 mt-1 uppercase tracking-wider">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {ai_extraction.skills.map((skill, i) => {
                  const variants = ["secondary", "cyan", "purple", "success"] as const;
                  return (
                    <Badge key={skill} variant={variants[i % variants.length]} className="font-normal">
                      {skill}
                    </Badge>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {ai_extraction.summary && (
        <Card className="overflow-hidden shadow-md">
          <div className="h-0.5 bg-gradient-to-r from-amber-500 to-orange-400" />
          <CardHeader>
            <CardTitle className="text-[11px] font-semibold text-muted-foreground/60 uppercase tracking-wider">
              AI Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-foreground/80">{ai_extraction.summary}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground/50 px-1 pt-2">
        <span>Uploaded {formatDate(candidate.upload_date)} &middot; {candidate.filename}</span>
        {candidate.s3_key && (
          <a
            href={`/api/resume/${candidate.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <FileText className="h-3.5 w-3.5" />
            View Resume
          </a>
        )}
      </div>
    </div>
  );
}
