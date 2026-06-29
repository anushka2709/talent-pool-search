# Talent Pool Search

AI-powered resume parsing and candidate search platform. Upload resumes, extract structured information using Google Gemini AI (with Groq fallback), scrub PII before AI processing, and search/filter candidates.

## Tech Stack

- **Frontend**: Next.js 15, TypeScript, TailwindCSS, shadcn/ui, React Hook Form, TanStack Query
- **Backend**: Next.js Route Handlers, TypeScript
- **Database**: Supabase PostgreSQL
- **Storage**: AWS S3
- **AI**: Google Gemini 2.5 Flash, Groq (fallback)
- **Validation**: Zod
- **Deployment**: Vercel, Supabase, AWS S3

## Features

- **Multi-resume upload** with drag & drop, progress tracking (PDF/DOCX)
- **PII scrubbing** — email, phone, LinkedIn, GitHub removed before AI processing
- **AI extraction** via Gemini (fallback to Groq) — skills, experience, job title, location, summary
- **Candidate search** with skill, experience, location, and full-text search filters
- **Responsive table** with pagination, sorting, bulk delete, CSV export
- **Candidate profile** — contact info, professional info, AI summary
- **Statistics dashboard** — total candidates, unique skills, locations, avg experience

## Setup

### Prerequisites

- Node.js 18+
- Supabase account
- AWS S3 bucket
- Google Gemini API key (optional: Groq API key)

### Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `AWS_REGION` | AWS region (e.g. us-east-1) |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `S3_BUCKET_NAME` | S3 bucket for resume storage |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GROQ_API_KEY` | Groq API key (fallback) |
| `MAX_FILE_SIZE_MB` | Max upload size (default: 10) |

### Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor
3. Copy and run `sql/schema.sql`
4. (Optional) Run `scripts/seed.sql` for 30 fake candidates

### AWS S3 Setup

1. Create an S3 bucket (e.g. `talent-pool-resumes`)
2. Set CORS configuration to allow uploads from your domain
3. Create IAM credentials with `s3:PutObject` permission

### Gemini API Setup

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Generate an API key for Gemini 2.5 Flash
3. Add to `GEMINI_API_KEY` in `.env.local`

### Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Deployment

### Vercel

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables
4. Deploy

### Supabase

Already cloud-hosted. Just copy the connection details.

### AWS S3

Already cloud-hosted. Configure CORS for your Vercel domain.

## Architecture

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── upload/             # Resume upload page
│   ├── candidates/         # Candidate search & profile pages
│   └── api/                # Route handlers (upload, candidates)
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── upload/             # Upload zone, file list
│   ├── candidates/         # Table, filters, profile, stats
│   └── layout/             # Navbar, providers
├── hooks/                  # TanStack Query hooks
├── services/               # Business logic
│   ├── resume-parser.ts    # PDF/DOCX parsing
│   ├── pii-scrubber.ts     # PII regex extraction & scrubbing
│   ├── ai-service.ts       # Gemini + Groq AI extraction
│   ├── candidate-service.ts # Supabase CRUD
│   └── upload-service.ts   # Upload pipeline orchestration
├── lib/                    # Client inits (Supabase, S3, utils)
├── types/                  # TypeScript types
└── utils/                  # Zod validation schemas
sql/                        # Database schema & indexes
scripts/                    # Seed data
```

## API Documentation

### POST /api/upload

Upload a resume file (multipart/form-data).

**Request**: `file` field with PDF or DOCX
**Response**:
```json
{ "success": true, "candidateId": "uuid", "filename": "resume.pdf" }
```

### GET /api/candidates

List candidates with filters.

**Query params**: `skill`, `minExperience`, `location`, `search`, `page`, `pageSize`, `sortBy`, `sortOrder`

**Response**:
```json
{
  "data": [{ "id": "uuid", "name": "...", "latest_job_title": "...", "years_of_experience": 5, "location": "...", "skills": [], "upload_date": "..." }],
  "total": 30,
  "page": 1,
  "pageSize": 10,
  "totalPages": 3
}
```

### DELETE /api/candidates

Bulk delete candidates.

**Request**: `{ "ids": ["uuid1", "uuid2"] }`

### GET /api/candidates/[id]

Get a single candidate's full profile.

## Tradeoffs

- **pdf-parse / mammoth** run server-side — may hit memory limits on large files in serverless. For production, offload to a queue (e.g. BullMQ + Redis).
- **S3 upload** happens synchronously in the request — for high throughput, use presigned URLs or a background worker.
- **Supabase row-level security** is permissive (anon access) — add proper auth in production.
- **AI retry** is manual (single retry on parse failure) — consider an exponential backoff strategy.

## Future Improvements

- Resume processing queue with BullMQ + Redis
- Presigned S3 URLs for client-side upload
- Authentication (NextAuth.js / Clerk)
- Dark mode toggle
- Resume preview (PDF viewer)
- Duplicate detection via embedding similarity
- Full-text search with pgvector embeddings
- Webhook notifications for processing completion
