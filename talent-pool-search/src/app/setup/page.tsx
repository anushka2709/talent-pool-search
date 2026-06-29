"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, CheckCircle2, XCircle } from "lucide-react";

export default function SetupPage() {
  const [status, setStatus] = useState("");

  const checkTable = async () => {
    setStatus("Checking...");
    const res = await fetch("/api/debug");
    const data = await res.json();
    setStatus(data.status?.supabase_connection || "unknown");
  };

  const isOk = status.includes("ok");

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl overflow-hidden shadow-lg">
        <div className="h-1 bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)]" />
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] flex items-center justify-center shadow-lg shadow-primary/25">
            <Database className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">Database Setup</CardTitle>
          <CardDescription className="text-base">
            The candidates table needs to be created before uploads will work.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="rounded-xl p-5 space-y-3 bg-muted/20 border border-border/20">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] text-white text-xs font-bold shadow-sm">1</span>
              <p className="font-medium">Open Supabase SQL Editor</p>
            </div>
            <ol className="list-decimal pl-12 space-y-1.5 text-sm text-muted-foreground/80">
              <li>Go to <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-primary underline underline-offset-2 hover:opacity-80">Supabase Dashboard</a></li>
              <li>Select your project</li>
              <li>Click <strong>SQL Editor</strong> in the left sidebar</li>
              <li>Click <strong>New Query</strong></li>
            </ol>
          </div>

          <div className="rounded-xl p-5 space-y-3 bg-muted/20 border border-border/20">
            <div className="flex items-center gap-3">
              <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] text-white text-xs font-bold shadow-sm">2</span>
              <p className="font-medium">Run this SQL</p>
            </div>
            <pre className="text-xs bg-background/60 p-4 rounded-xl overflow-x-auto whitespace-pre-wrap border border-border/20 leading-relaxed">
{`CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_info JSONB NOT NULL,
  ai_extraction JSONB NOT NULL,
  raw_scrubbed_text TEXT NOT NULL DEFAULT '',
  s3_key TEXT,
  filename TEXT NOT NULL,
  upload_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_candidates_upload_date ON candidates (upload_date DESC);
CREATE INDEX idx_candidates_name ON candidates USING GIN ((contact_info->>'name') gin_trgm_ops);
CREATE INDEX idx_candidates_location ON candidates USING GIN ((ai_extraction->>'location') gin_trgm_ops);
CREATE INDEX idx_candidates_job_title ON candidates USING GIN ((ai_extraction->>'latestJobTitle') gin_trgm_ops);
CREATE INDEX idx_candidates_skills ON candidates USING GIN ((ai_extraction->'skills'));
CREATE INDEX idx_candidates_experience ON candidates (((ai_extraction->>'yearsOfExperience')::int));
CREATE INDEX idx_candidates_fulltext ON candidates USING GIN (to_tsvector('english', raw_scrubbed_text));

ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read for anon" ON candidates
  FOR SELECT TO anon USING (true);

CREATE POLICY "Enable insert for anon" ON candidates
  FOR INSERT TO anon WITH CHECK (true);`}
            </pre>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button onClick={checkTable} className="gap-2 press-effect">
              <Database className="h-4 w-4" />
              Test Connection
            </Button>
            {status && status !== "Checking..." && (
              <div className="flex items-center gap-2 text-sm">
                {isOk ? (
                  <><CheckCircle2 className="h-4 w-4 text-emerald-500" /><span className="text-emerald-600 dark:text-emerald-400">Connected</span></>
                ) : (
                  <><XCircle className="h-4 w-4 text-amber-500" /><span className="text-amber-600 dark:text-amber-400">{status}</span></>
                )}
              </div>
            )}
            {status === "Checking..." && (
              <span className="text-sm text-muted-foreground animate-pulse-soft">Checking...</span>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
