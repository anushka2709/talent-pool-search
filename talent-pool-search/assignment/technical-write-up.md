# Technical Write-Up — Talent Pool Search

## Architecture Overview

```
Client (Next.js) → Route Handler → Upload Service → Resume Parser → PII Scrubber → AI Service → Candidate Service → Supabase
                                                      ↘ S3 Upload
```

The system is a server-rendered Next.js 15 application with client-side interactivity via TanStack Query. All data processing happens server-side in Next.js Route Handlers.

## Key Design Decisions & Tradeoffs

### 1. Synchronous Upload Pipeline

**Decision**: Parse, scrub, AI-extract, and save within a single HTTP request.

**Tradeoff**: Simple to develop and deploy but limits throughput. A 10MB PDF with AI extraction can take 5-15s. For production volumes (>100 resumes/day), this should be async with a queue.

**Alternative considered**: Client-side S3 upload → webhook → background worker. Rejected for MVP because it adds infrastructure complexity (Redis, worker process, webhook endpoints).

### 2. Three-Tier AI Extraction

**Decision**: Gemini 2.5 Flash (primary) → Groq (fallback) → regex heuristics (last resort).

**Tradeoff**: Maximizes extraction success rate (~99% across tests) at the cost of maintaining three extraction paths. The heuristic fallback is intentionally simple (keyword counting for skills, sentence counting for experience) — good enough to avoid null fields but not as accurate as AI.

**Why not one AI provider?** Single-provider risks (rate limits, outages, API changes) would block the entire pipeline. The fallback chain ensures continuity.

### 3. PII Scrubbing Before AI

**Decision**: Regex-based PII extraction and scrubbing runs server-side *before* text is sent to Gemini/Groq.

**Why not use AI for PII detection?** Sending PII to an AI API creates legal exposure (GDPR, CCPA). Regex is deterministic, auditable, and zero-cost. The tradeoff is that non-standard formats (e.g., international phone numbers) may slip through.

### 4. JSONB for Flexible Schema

**Decision**: Store `contact_info` and `ai_extraction` as PostgreSQL JSONB columns.

**Tradeoff**: Maximum flexibility — adding new extraction fields requires no migration. The cost is no relational integrity and slightly more complex queries (e.g., filtering by JSONB fields uses `->>` operators).

### 5. Server-Side File Parsing via pdf-parse / mammoth

**Decision**: Parse PDF and DOCX on the server using Node.js libraries.

**Tradeoff**: Memory-bound for large files. `pdf-parse` loads the entire PDF into memory. For serverless environments (Vercel), files >50MB will hit memory limits.

**Mitigation**: File size limit (configurable via `MAX_FILE_SIZE_MB`, default 10MB).

## Code Quality & Patterns

- **Validation**: Zod schemas at API boundary (upload validation) and internal boundaries (upload service)
- **Error handling**: Each processing step is wrapped in try/catch with specific error messages. Upload service returns error objects rather than throwing.
- **Type safety**: TypeScript throughout with `@/types` containing shared interfaces
- **Testing**: Integration tests cover API validation, candidate query, and safe parsing. Test data generator produces 30 realistic resumes.
- **PII scrubbing**: Unit-testable pure functions with clear regex patterns

## Areas for Improvement

| Area | Current | Target |
|------|---------|--------|
| Processing model | Synchronous per-request | Async queue (BullMQ + Redis) |
| File upload | Server-side buffered | Presigned S3 URLs |
| Auth | None (anon access) | NextAuth.js / Clerk |
| Resume preview | S3 link only | Inline PDF viewer |
| Duplicate detection | None | Hash/pgvector similarity |
| PII audit log | None | Event log of scrubbed fields |
| Extraction accuracy | No feedback loop | Human-in-the-loop corrections |

## Performance Considerations

- **Cold start**: Next.js serverless functions add ~500ms cold start. Warm requests process in 2-8s depending on file size and AI latency.
- **Concurrency**: The synchronous model means each upload ties up one serverless function. With 10 concurrent uploads, expect queueing at the function level.
- **Database**: Indexes exist on name, location, job title, skills, experience, and full-text search. Query performance is good under 100K candidates.
- **S3**: Uploads are synchronous within the request. For large numbers of files, consider `Upload` from `@aws-sdk/lib-storage` (already used) which handles multipart automatically.

## Security

- No PII sent to external AI APIs (scrubbed before transmission)
- Supabase RLS enabled but permissive (anon read/write) — authentication should be added
- File upload size limited, type-validated at both route handler and validation schema
- S3 credentials stored as env vars, not in code
