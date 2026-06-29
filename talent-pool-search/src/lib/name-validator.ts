const REJECTED_WORDS = [
  "developer", "engineer", "manager", "designer", "analyst", "scientist",
  "director", "coordinator", "specialist", "representative", "consultant",
  "architect", "administrator", "associate", "intern", "trainee",
  "senior", "junior", "lead", "principal", "staff", "head of",
  "experienced", "recent", "graduate", "student", "fresher",
];

const REJECTED_EXACT = [
  "unknown", "profile", "resume", "curriculum vitae", "cv",
  "application", "candidate", "employee", "staff", "personnel",
  "professional", "expert", "specialist",
];

export function isValidPersonName(name: string): boolean {
  if (!name || name.length < 3) return false;

  const trimmed = name.trim();

  if (!/[A-Za-z]/.test(trimmed)) return false;

  const lower = trimmed.toLowerCase();
  if (REJECTED_EXACT.some((r) => lower === r)) return false;

  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 5) return false;

  const containsAlphabetic = words.some((w) => /[A-Za-z]/.test(w));
  if (!containsAlphabetic) return false;

  if (/,/.test(trimmed)) return false;

  const twoLetterWords = words.filter((w) => /^[A-Za-z]{2}$/.test(w));
  if (twoLetterWords.length > 1) return false;
  if (twoLetterWords.length === 1 && /\d/.test(trimmed)) return false;

  for (const word of words) {
    const clean = word.replace(/[^A-Za-z\u00C0-\u024F'-]/g, "");
    if (clean.length === 0) return false;
    if (clean.length >= 3 && REJECTED_WORDS.includes(clean.toLowerCase())) return false;
  }

  return true;
}

function isSingleWordName(word: string): boolean {
  if (!word) return false;
  if (word.length < 2) return false;
  if (word === word.toUpperCase()) return false;
  if (/[^A-Za-z\u00C0-\u024F'-]/.test(word)) return false;
  if (word.length >= 3) {
    const lower = word.toLowerCase();
    if (REJECTED_WORDS.includes(lower)) return false;
  }
  return true;
}

function joinNameParts(parts: string[]): string {
  return parts
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase())
    .join(" ");
}

export function extractNameFromRawText(text: string): string | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);

  // Strategy 1: Check each line for a complete valid name
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    const line = lines[i];
    if (line.length < 2 || line.length > 80) continue;
    if (/^https?:\/\//i.test(line)) continue;
    if (/^@/.test(line)) continue;
    if (/[<>{}[\]\\]/.test(line)) continue;
    if (/@/.test(line)) continue;
    if (/\d{3,}/.test(line) || /\+1\s/.test(line)) continue;
    if (/linkedin|github|facebook|twitter/i.test(line)) continue;

    const hasComma = /,/.test(line);
    if (hasComma) {
      const [maybeName] = line.split(",").filter(Boolean);
      if (maybeName) {
        const trimmed = maybeName.trim();
        if (trimmed === trimmed.toUpperCase() && /\s/.test(trimmed)) {
          const tc = joinNameParts(trimmed.split(/\s+/));
          if (isValidPersonName(tc)) return tc;
        }
        if (isValidPersonName(trimmed)) return trimmed;
      }
      continue;
    }

    if (line === line.toUpperCase() && /\s/.test(line)) {
      const tc = joinNameParts(line.split(/\s+/));
      if (isValidPersonName(tc)) return tc;
    }

    if (isValidPersonName(line)) return line;
  }

  // Strategy 2: Merge consecutive single-word lines (sidebar layout: "Carlos" / "Mendoza")
  let merged: string[] = [];
  for (let i = 0; i < Math.min(lines.length, 10); i++) {
    const line = lines[i];
    if (isSingleWordName(line)) {
      merged.push(line);
      if (merged.length >= 2) {
        const candidate = joinNameParts(merged);
        if (isValidPersonName(candidate)) return candidate;
      }
    } else {
      merged = [];
    }
  }

  // Strategy 3: Check the very first single word + next non-noise word
  for (let i = 0; i < Math.min(lines.length, 8); i++) {
    if (isSingleWordName(lines[i])) {
      for (let j = i + 1; j < Math.min(lines.length, i + 4); j++) {
        const skip = /^(https?:\/\/|@|[<>{}[\]\\]|@|\d|\+1|linkedin|github)/i.test(lines[j]);
        if (skip) continue;
        const pair = joinNameParts([lines[i], lines[j]]);
        if (isValidPersonName(pair)) return pair;
        break;
      }
    }
  }

  // Strategy 4: Extract from email local part
  const emailMatch = text.match(/\b([A-Za-z0-9._%+-]+)@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
  if (emailMatch) {
    const local = emailMatch[1].replace(/[._-]/g, " ");
    const tc = joinNameParts(local.split(/\s+/));
    if (isValidPersonName(tc)) return tc;
  }

  // Strategy 5: Extract from LinkedIn URL
  const linkedinMatch = text.match(/linkedin\.com\/in\/([A-Za-z0-9-]+)/i);
  if (linkedinMatch) {
    const nameFromUrl = linkedinMatch[1].replace(/[-]/g, " ");
    const tc = joinNameParts(nameFromUrl.split(/\s+/));
    if (isValidPersonName(tc)) return tc;
  }

  return null;
}
