-- Talent Pool Search Database Schema
-- Run this in Supabase SQL Editor

-- Enable pg_trgm for full-text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Candidates table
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

-- Indexes for search
CREATE INDEX idx_candidates_upload_date ON candidates (upload_date DESC);
CREATE INDEX idx_candidates_name ON candidates USING GIN ((contact_info->>'name') gin_trgm_ops);
CREATE INDEX idx_candidates_location ON candidates USING GIN ((ai_extraction->>'location') gin_trgm_ops);
CREATE INDEX idx_candidates_job_title ON candidates USING GIN ((ai_extraction->>'latestJobTitle') gin_trgm_ops);
CREATE INDEX idx_candidates_skills ON candidates USING GIN ((ai_extraction->'skills'));
CREATE INDEX idx_candidates_experience ON candidates (((ai_extraction->>'yearsOfExperience')::int));
CREATE INDEX idx_candidates_fulltext ON candidates USING GIN (to_tsvector('english', raw_scrubbed_text));

-- Row level security
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;

-- Allow public read/write for authenticated users (adjust as needed)
CREATE POLICY "Enable all for authenticated users" ON candidates
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Allow anon read access if needed for the app
CREATE POLICY "Enable read for anon" ON candidates
  FOR SELECT
  TO anon
  USING (true);

-- Allow anon insert
CREATE POLICY "Enable insert for anon" ON candidates
  FOR INSERT
  TO anon
  WITH CHECK (true);
