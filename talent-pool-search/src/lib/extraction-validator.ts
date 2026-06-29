import type { AIExtraction } from "@/types";

const REJECTED_JOB_TITLE_WORDS = [
  "resume", "profile", "objective", "summary", "experience", "skills",
  "education", "curriculum", "vitae", "cv", "career", "recent graduate",
  "fresh graduate", "entry level", "internship", "intern", "trainee",
];

const REJECTED_JOB_TITLE_EXACT = [
  "resume", "profile", "objective", "summary", "experienced professional",
  "software developer resume", "recent graduate", "career objective",
  "professional summary", "skill", "skills", "education", "work experience",
];

const COMMON_TECH_TERMS = [
  "javascript", "typescript", "python", "java", "golang", "rust", "c++", "ruby",
  "php", "swift", "kotlin", "scala", "react", "angular", "vue", "node.js",
  "next.js", "express", "django", "flask", "spring", "aws", "azure", "gcp",
  "docker", "kubernetes", "terraform", "git", "github", "postgresql", "mysql",
  "mongodb", "redis", "graphql", "rest", "sql", "html", "css", "sass",
  "tailwind", "figma", "tensorflow", "pytorch", "tableau", "power bi",
  "agile", "scrum", "ci/cd", "cd", "api", "frontend", "backend", "full stack",
  "redux", "webpack", "babel", "eslint", "prettier", "jest", "mocha", "chai",
  "cypress", "playwright", "selenium", "puppeteer", "nginx", "apache",
  "linux", "unix", "bash", "shell", "powershell", "yarn", "npm", "pnpm",
  "prometheus", "grafana", "datadog", "new relic", "splunk", "elasticsearch",
  "kibana", "logstash", "rpc", "restful", "soap", "grpc", "protobuf",
  "deep learning", "machine learning", "computer vision", "nlp",
  "data analysis", "data analytics", "data warehouse", "data pipeline",
  "product analytics", "inventory analytics", "business analytics",
  "etl", "olap", "oltp", "data lake", "data mart", "data modeling",
];

const COMMON_GEOGRAPHIC_TERMS = [
  "city", "state", "country", "province", "district", "region",
  "delhi", "mumbai", "bangalore", "hyderabad", "chennai", "kolkata",
  "pune", "ahmedabad", "jaipur", "lucknow", "noida", "gurgaon",
  "san francisco", "new york", "london", "berlin", "paris", "tokyo",
  "singapore", "dubai", "sydney", "toronto", "vancouver", "seattle",
  "austin", "boston", "chicago", "los angeles", "portland", "denver",
  "atlanta", "miami", "dallas", "houston", "philadelphia", "washington dc",
  "india", "usa", "uk", "germany", "canada", "australia", "japan",
  "china", "brazil", "france", "netherlands", "switzerland", "sweden",
  "california", "texas", "new york", "washington", "illinois",
  "massachusetts", "florida", "pennsylvania", "ohio", "georgia",
  "north carolina", "virginia", "colorado", "oregon", "arizona",
  "michigan", "minnesota", "washington dc", "ontario", "british columbia",
];

const US_STATES = new Set([
  "al", "ak", "az", "ar", "ca", "co", "ct", "de", "fl", "ga",
  "hi", "id", "il", "in", "ia", "ks", "ky", "la", "me", "md",
  "ma", "mi", "mn", "ms", "mo", "mt", "ne", "nv", "nh", "nj",
  "nm", "ny", "nc", "nd", "oh", "ok", "or", "pa", "ri", "sc",
  "sd", "tn", "tx", "ut", "vt", "va", "wa", "wv", "wi", "wy",
]);

function isUSTwoLetterState(token: string): boolean {
  return US_STATES.has(token.toLowerCase().replace(/\./g, ""));
}

const KNOWN_COUNTRY_CODES = new Set([
  "uk", "us", "ca", "au", "jp", "de", "fr", "nl", "ch", "se", "no", "dk",
  "fi", "ie", "be", "at", "pt", "es", "it", "gr", "pl", "cz", "hu", "ro",
  "bg", "hr", "sk", "si", "lt", "lv", "ee", "is", "lu", "mt", "cy",
  "ae", "il", "in", "br", "mx", "ar", "cl", "co", "pe", "za", "ng",
  "ke", "eg", "ma", "gh", "tn", "dz", "my", "sg", "id", "ph", "th",
  "vn", "kr", "tw", "hk", "nz", "ua", "cn",
]);

function isValidTwoLetterCode(code: string): boolean {
  return isUSTwoLetterState(code) || KNOWN_COUNTRY_CODES.has(code);
}

function looksLikeGeographicLocation(value: string): boolean {
  if (!value || value.length < 2) return false;
  const lower = value.toLowerCase().trim();

  if (lower === "remote" || lower === "hybrid" || lower === "on-site") return false;
  if (lower === "relocate" || lower === "willing to relocate" || lower === "open to relocate") return false;

  const words = value.split(/[\s,]+/).filter(Boolean);

  if (words.length === 1) {
    const w = words[0].toLowerCase();
    if (COMMON_TECH_TERMS.includes(w)) return false;
    if (w === "remote" || w === "hybrid") return false;
    if (w.length < 3) return false;
    return true;
  }

  const allTwoLetter = words.every(w => /^[a-z]{2}$/i.test(w.replace(/\./g, "")));
  if (allTwoLetter && words.length >= 2) {
    const validCount = words.filter(w => isValidTwoLetterCode(w)).length;
    if (validCount < words.length) return false;
  }

  const lastWord = words[words.length - 1].toLowerCase().replace(/\./g, "");
  if (/^[a-z]{2}$/.test(lastWord)) {
    if (!isValidTwoLetterCode(lastWord)) return false;
    const beforeCode = words.slice(0, -1).join(" ").toLowerCase();
    if (beforeCode.length < 3) return false;
    const multiWordTechTerms = COMMON_TECH_TERMS.filter(t => t.includes(" "));
    if (multiWordTechTerms.some(t => beforeCode.includes(t))) return false;
    const beforeWords = words.slice(0, -1);
    const techBeforeCount = beforeWords.filter(w => COMMON_TECH_TERMS.includes(w.toLowerCase())).length;
    if (techBeforeCount > 0 && techBeforeCount === beforeWords.length) return false;
    return true;
  }

  if (["india", "usa", "germany", "canada", "australia", "japan",
       "china", "france", "netherlands", "switzerland", "sweden",
       "singapore", "dubai", "uae", "brazil", "italy", "spain", "jordan",
       "ghana", "nigeria", "kenya", "south africa", "egypt", "morocco",
       "mexico", "argentina", "chile", "colombia", "peru",
       "south korea", "taiwan", "hong kong", "thailand", "vietnam",
       "indonesia", "malaysia", "philippines", "new zealand",
       "england", "scotland", "wales", "ireland"].includes(lastWord)) return true;

  const techTermCount = words.filter(w => COMMON_TECH_TERMS.includes(w.toLowerCase())).length;
  if (techTermCount >= 2) return false;
  if (techTermCount === 1 && words.length <= 2) return false;

  return true;
}

function normalizeJobTitle(title: string): string {
  return title.replace(/^["']|["']$/g, "").trim();
}

function isValidJobTitle(value: string): boolean {
  if (!value || value.length < 3) return false;
  const normalized = normalizeJobTitle(value);
  const lower = normalized.toLowerCase();

  for (const rejected of REJECTED_JOB_TITLE_EXACT) {
    if (lower === rejected) return false;
  }
  for (const word of REJECTED_JOB_TITLE_WORDS) {
    if (lower.includes(word)) return false;
  }

  const words = normalized.split(/\s+/);
  if (words.length === 1 && words[0].length < 3) return false;

  if (COMMON_TECH_TERMS.includes(lower)) return false;
  const techCount = words.filter(w => COMMON_TECH_TERMS.includes(w.toLowerCase())).length;
  if (techCount === words.length) return false;

  if (/\.(pdf|docx?|txt)$/i.test(value)) return false;

  return true;
}

function cleanLocationValue(value: string): string {
  if (!value) return "";
  let cleaned = value.trim();
  cleaned = cleaned.replace(/^(location|address|based in|located in)\s*:\s*/i, "");
  cleaned = cleaned.replace(/\s*\[?(EMAIL|PHONE|LINKEDIN|GITHUB)\]?\s*/gi, "");
  cleaned = cleaned.trim();
  if (cleaned.length < 2) return "";
  if (cleaned === cleaned.toUpperCase() && cleaned.length > 5) {
    const titleCased = cleaned.toLowerCase().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    return titleCased;
  }
  return cleaned;
}

export function validateExtraction(extraction: AIExtraction): AIExtraction {
  const result = { ...extraction };

  if (result.latestJobTitle) {
    const cleaned = normalizeJobTitle(result.latestJobTitle);
    if (!isValidJobTitle(cleaned)) {
      result.latestJobTitle = "";
    } else {
      result.latestJobTitle = cleaned;
    }
  }

  if (result.location) {
    const cleaned = cleanLocationValue(result.location);
    if (cleaned && looksLikeGeographicLocation(cleaned)) {
      result.location = cleaned;
    } else {
      result.location = "";
    }
  }

  if (typeof result.yearsOfExperience !== "number" || isNaN(result.yearsOfExperience)) {
    result.yearsOfExperience = 0;
  }
  if (result.yearsOfExperience < 0) {
    result.yearsOfExperience = 0;
  }
  if (result.yearsOfExperience > 60) {
    result.yearsOfExperience = 0;
  }

  if (!Array.isArray(result.skills)) {
    result.skills = [];
  }
  result.skills = result.skills.filter(
    (s) => typeof s === "string" && s.trim().length > 0
  );

  if (typeof result.summary !== "string") {
    result.summary = "";
  }

  return result;
}

export { isValidJobTitle, looksLikeGeographicLocation, cleanLocationValue };
