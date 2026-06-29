export interface ExtractedContact {
  name: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
}

const EMAIL_REGEX = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}(?:\s*(?:ext|x|ext.)\s*\d{1,5})?/g;
const LINKEDIN_REGEX = /https?:\/\/(www\.)?linkedin\.com\/[a-zA-Z0-9_-]+\/?/gi;
const GITHUB_REGEX = /https?:\/\/(www\.)?github\.com\/[a-zA-Z0-9_-]+\/?/gi;

const NAME_PATTERNS = [
  /^([A-Z][a-z]+)\s+([A-Z][a-z]+)/m,
  /^([A-Z][a-z]+)\s+([A-Z]\.)\s+([A-Z][a-z]+)/m,
];

export function extractContactInfo(text: string): ExtractedContact {
  const emails = text.match(EMAIL_REGEX) || [];
  const phones = text.match(PHONE_REGEX) || [];
  const linkedinUrls = text.match(LINKEDIN_REGEX) || [];
  const githubUrls = text.match(GITHUB_REGEX) || [];

  let name = "";
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  for (const line of lines.slice(0, 5)) {
    for (const pattern of NAME_PATTERNS) {
      const match = line.match(pattern);
      if (match) {
        name = match[0];
        break;
      }
    }
    if (name) break;
  }

  return {
    name,
    email: emails[0] || "",
    phone: phones[0] || "",
    linkedinUrl: linkedinUrls[0] || "",
    githubUrl: githubUrls[0] || "",
  };
}

export function scrubPII(text: string): string {
  const scrubbed = text
    .replace(EMAIL_REGEX, "[EMAIL]")
    .replace(PHONE_REGEX, "[PHONE]")
    .replace(LINKEDIN_REGEX, "[LINKEDIN]")
    .replace(GITHUB_REGEX, "[GITHUB]");
  return scrubbed;
}
