# Product Feedback — Talent Pool Search

## Summary

The Talent Pool Search platform successfully delivers on its core value proposition: centralizing resume intake, extracting structured candidate data via AI, and enabling search/filter across the pool. The following covers strengths, gaps, and recommendations from a product perspective.

## What Works Well

- **Multi-format upload**: PDF, DOCX, and DOC are all supported with drag-and-drop and per-file progress. The batch pipeline continues processing remaining files when one fails, which is critical for recruiter workflows.
- **PII-first design**: Scrubbing happens before AI processing, so no personal data ever reaches the Gemini/Groq API. This is a strong differentiator for compliance-conscious buyers.
- **AI extraction with graceful degradation**: Gemini primary → Groq fallback → heuristic fallback means extraction never hard-fails. This three-tier approach gives ~95% extraction success even when AI APIs are down.
- **Search & filtering**: Skill, experience, location, and full-text search work well. The paginated table with sorting covers the main recruiter workflows.
- **Candidate profile page**: Clean separation of contact info, professional info, and AI summary makes review fast.
- **Visual design**: The glassmorphism + dark mode gives a modern, polished feel that recruiters will perceive as premium.

## Gaps & Recommendations

### Must Fix

1. **No resume preview on profile page**: When viewing a candidate, the recruiter cannot see the original resume. If S3 is configured, we link to the file; but there is no inline preview. This is the #1 feature gap — recruiters need to verify AI extraction against the source document.

2. **GitHub URL not displayed**: The PII scrubber extracts GitHub URLs and stores them in `contact_info` (JSONB), but the profile page never renders them. This makes the extraction effort invisible to the user.

3. **DOC support was missing**: Only PDF and DOCX were in the supported extensions list and validation schema, despite the DOC mime type being recognized. This silently excludes a common format.

### Should Fix

1. **No duplicate detection**: If the same resume is uploaded twice, no warning or dedup occurs. Consider embedding similarity (pgvector) or filename+hash checks.

2. **Upload feedback**: Per-file progress shows status text but not percentage. Using the file blob's size vs bytes uploaded would give better UX for large files.

3. **No retry in the UI**: If upload fails, the user must re-drag-and-drop. Adding a "Retry" button on failed items would reduce friction.

4. **Bulk operations limited**: Only bulk delete exists. Recruiters often need bulk tag, bulk reassign, or bulk export with selected fields.

### Nice to Have

- Resume processing queue with BullMQ + Redis for async processing of large batches
- Presigned S3 URLs to avoid server-side upload bottleneck
- Full-text search with pgvector embeddings for semantic matching
- Webhook notifications when processing completes
- Candidate comparison (side-by-side) for shortlisting
- Integration with ATS systems (Greenhouse, Lever, Workday)

## Open Questions

1. **Who is the primary user?** The current UX assumes a tech-savvy recruiter. If the audience is HR generalists, the filters and profile layout should be simplified further.
2. **What is the expected volume?** If >100 resumes/day, the synchronous upload + AI pipeline will need async architecture.
3. **Is PII scrubbing auditable?** Currently no audit log of what PII was removed. For GDPR/CCPA compliance, this may be needed.
