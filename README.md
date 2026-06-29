# Talent Pool Search

Talent Pool Search is an AI-powered resume screening and candidate management application built with Next.js, Supabase, AWS S3, and Google's Gemini API. Recruiters can upload resumes, automatically extract structured candidate information using AI, securely store resumes in AWS S3, and search candidates based on skills and profile information.

## Features

* Upload resumes (PDF/DOCX)
* AI-powered resume parsing using Gemini
* Automatic extraction of:

  * Name
  * Email
  * Phone Number
  * Skills
  * Latest Job Title
  * Experience
  * Location
  * Summary
* Secure resume storage using AWS S3
* Candidate database using Supabase
* Search candidates by name or skills
* Candidate detail page
* View original uploaded resume
* Responsive dark UI

---

## Tech Stack

Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

Backend

* Next.js API Routes

Database

* Supabase (PostgreSQL)

Storage

* AWS S3

AI

* Google Gemini API

---

## Environment Variables

Create a `.env.local` file with:

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=

AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
S3_BUCKET_NAME=

GEMINI_API_KEY=

MAX_FILE_SIZE_MB=10
```

---

## Installation

Clone the repository

```bash
git clone <repository-url>
```

Install dependencies

```bash
npm install
```

Run the development server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

## Project Structure

```
src/
 ├── app
 ├── components
 ├── services
 ├── lib
 ├── utils
 └── types
```

---

## How It Works

1. Recruiter uploads a resume.
2. Resume is uploaded to AWS S3.
3. Text is extracted from the resume.
4. Gemini extracts structured candidate information.
5. Candidate data is stored in Supabase.
6. Recruiters can search candidates and view complete profiles.
7. Original resumes can be opened directly from AWS S3.

---

## Future Improvements

* Semantic search using embeddings
* Candidate ranking
* Duplicate resume detection
* Interview scheduling
* Authentication and role-based access
* Resume comparison
* Advanced filters
* Bulk upload progress tracking

---

## AI Model Used

Google Gemini was used because it provides reliable structured JSON extraction from resumes with good accuracy while remaining easy to integrate through API calls.

---
