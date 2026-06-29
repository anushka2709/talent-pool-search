# Compliance Report — PII Handling & Data Protection

## Scope

This report assesses the Talent Pool Search platform's handling of personally identifiable information (PII) in resume processing, covering data collection, scrubbing, storage, and third-party data sharing.

## Data Flow Summary

```
Resume Upload → [Server]
  → Raw text extraction (PDF/DOCX)
  → PII extraction (name, email, phone, LinkedIn, GitHub)
  → PII scrubbing (replace with placeholders)
  → AI extraction on scrubbed text only
  → Store contact_info (PII) + ai_extraction + scrubbed text in Supabase
  → Store raw file in S3 (optional)
```

## PII Categories Handled

| PII Type | Extracted? | Scrubbed? | Stored Separately? | Sent to AI? |
|----------|-----------|-----------|-------------------|-------------|
| Full name | Yes | Yes | In `contact_info` JSONB | No |
| Email address | Yes | Yes | In `contact_info` JSONB | No |
| Phone number | Yes | Yes | In `contact_info` JSONB | No |
| LinkedIn URL | Yes | Yes | In `contact_info` JSONB | No |
| GitHub URL | Yes | Yes | In `contact_info` JSONB | No |
| All other text | No* | No | In `raw_scrubbed_text` | Yes (scrubbed) |

*Only specific regex patterns are extracted. Remaining text is scrubbed of matched patterns but may contain other info.

## Compliance Assessment

### GDPR (General Data Protection Regulation)

**Data minimization**: PII extraction is limited to what is necessary for candidate identification. The system does not extract sensitive categories (health, religion, ethnicity).

**Purpose limitation**: Data is used solely for candidate search and matching.

**Storage limitation**: No retention policy is implemented. Candidates are stored indefinitely. **Recommendation**: Add a data retention configuration (e.g., auto-delete after 12 months).

**Right to erasure**: Bulk delete API exists. No self-service deletion for candidates.

**Third-party processing**: AI providers (Gemini, Groq) receive only scrubbed text — no PII is transmitted to them. This is the strongest compliance safeguard in the system.

**Data transfer**: If using US-based AI providers, ensure Standard Contractual Clauses (SCCs) are in place for EU data subjects.

### CCPA (California Consumer Privacy Act)

**Right to know**: No endpoint exists for a data subject to request what PII is stored about them.

**Right to delete**: Bulk delete API covers this, but no subject-friendly mechanism.

**Opt-out of sale**: The system does not sell data, but no notice is given to users.

### SOC 2 / Enterprise Readiness

| Requirement | Status | Gap |
|------------|--------|-----|
| Encryption at rest | Supabase provides AES-256 | S3 encryption should be verified server-side |
| Encryption in transit | TLS via HTTPS | Verify S3 transfers use TLS |
| Access controls | Supabase RLS (permissive) | No auth — anyone with the URL can read/write |
| Audit logging | None | No log of who accessed or modified data |
| Input validation | Zod + size limits | Adequate |
| Vulnerability scanning | Not implemented | CI/CD pipeline should include SAST |

## Recommendations

### Critical

1. **Add authentication before production**. Supabase RLS currently allows anonymous read/write. Any user with the URL can access all candidate PII. Implement NextAuth.js or Clerk with role-based access (admin, recruiter, viewer).

2. **Audit log for PII access**. Log every read of `contact_info` fields. Without this, data breaches cannot be detected or scoped.

### High

3. **Verify S3 bucket encryption**. Ensure the S3 bucket has default AES-256 encryption enabled and that bucket policies restrict access to the application only.

4. **Add data retention policy**. Configure auto-deletion of candidates older than a configurable period (e.g., 12 months) with an opt-out for active candidates.

5. **CDN/edge caching review**. Verify that Vercel edge caching does not cache responses containing PII (e.g., candidate detail API responses).

### Medium

6. **Add PII preview warning**. When displaying contact info in the UI, consider obfuscating partial data by default with a "Reveal" toggle to reduce incidental exposure.

7. **Secure .env files**. Ensure `.env.local` and any `.env` files are in `.gitignore`. Currently `.env.example` is committed (good), but verify `.env.local` is excluded.

8. **Implement rate limiting** on upload and search endpoints to prevent data scraping.

9. **Add a privacy notice** to the application explaining what PII is collected, how it is used, and the user's rights under GDPR/CCPA.

### Low

10. **Consider PII classification enhancement**. Regex-based extraction catches standard formats but may miss non-standard international phone numbers or unusual email formats. A secondary NLP-based PII classifier could improve coverage without sending data to third parties.

## Conclusion

The platform's key compliance strength is that **PII is scrubbed before any third-party AI processing** — this is the single most important safeguard. The primary risk is the lack of authentication, which exposes all stored PII to anyone with network access. Adding auth and audit logging should be the top priority before handling real candidate data.
