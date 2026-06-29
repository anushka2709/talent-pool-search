import { AIExtraction } from "@/types";

const EXTRACTION_PROMPT = `You are a resume parsing assistant. Extract structured information from the scrubbed resume text below.

Return ONLY valid JSON with exactly these fields - no markdown, no explanation:
{
  "full_name": "",
  "skills": [],
  "yearsOfExperience": 0,
  "latestJobTitle": "",
  "location": "",
  "summary": ""
}

FIELD DEFINITIONS:

full_name: The candidate's ACTUAL PERSON NAME as it appears on the resume. This is a human name like "John Smith" or "Jane Marie Doe". This is NEVER a job title, NEVER a headline, NEVER a section heading. Return "" if uncertain.

latestJobTitle: The candidate's MOST RECENT professional role or job title from their work experience section.
- Examples: "Senior Software Engineer", "Machine Learning Engineer", "Data Analyst", "Backend Developer", "Product Manager", "DevOps Engineer", "Marketing Manager", "Financial Analyst"
- DO NOT use: resume title, profile heading, career objective, summary, desired role, or section headers
- DO NOT use words like: "Resume", "Profile", "Career Objective", "Summary", "Skills", "Education", "Work Experience", "Recent Graduate", "Entry Level"
- Look only in the WORK EXPERIENCE / EMPLOYMENT / PROFESSIONAL EXPERIENCE section
- Pick the FIRST (most recent) job title listed
- If a role says "Present" or "Current" - that is the latest job title
- If no real job title exists in work history, return "" (empty string)

location: The candidate's geographic location - city, state, or country where they currently reside.
- Examples: "Delhi, India", "Mumbai", "San Francisco, CA", "London, UK", "Berlin, Germany", "New York, NY", "Bangalore, India", "Seattle, WA"
- Look for: address line in contact section, current location, LinkedIn location
- NEVER return: programming languages (TypeScript, Python, React, Java, etc.), frameworks, libraries, tools, platforms
- NEVER return: "Remote", "Hybrid", company names, job titles, section headings, random text
- NEVER return: skill names, technology names, or anything that looks like a technical skill
- If the text says things like "TypeScript, React, Node.js" - that is NOT a location
- If no valid geographic location is found, return "" (empty string)

yearsOfExperience: Total years of professional experience as a NUMBER.
- CALCULATE from date ranges in work history
- Example date formats:
  "2019 - 2023" = 4 years
  "Jan 2021 - Present" = (current year 2026 minus 2021) = 5 years
  "June 2018 - March 2022" = approximately 4 years
  "2020 - Current" = approximately 6 years
- "Present" or "Current" means up to now (the year is 2026)
- Add up all jobs' durations if multiple positions are listed
- If dates are year-only ranges, compute as end minus start
- If dates are month-year ranges, compute precise fractional years
- NEVER default to 0 if work experience exists with date ranges
- If no dates found but multiple job titles are present, estimate minimum years
- Entry-level with internships: count partial experience
- Fresh graduate with absolutely no experience: return 0
- Maximum: 50 years
- If truly no experience information found, return 0

skills: Array of technical and professional skills explicitly mentioned in the resume.
- Include: programming languages, frameworks, tools, platforms, methodologies, technologies
- Deduplicate - each skill should appear only once
- Return as array of strings

summary: 2-3 sentence professional summary based on resume content.
- Synthesize the candidate's background, key expertise, and career level
- Leave empty if insufficient information

CRITICAL RULES:
- Do NOT infer or hallucinate values not present in the text
- If a field is unclear or missing from the resume, return "" for strings, [] for arrays, 0 for numbers
- Do NOT include any text or formatting outside the JSON object

Resume text:
`;

async function extractWithGemini(scrubbedText: string): Promise<AIExtraction> {
  const { GoogleGenerativeAI } = await import("@google/generative-ai");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: EXTRACTION_PROMPT + scrubbedText }] }],
    generationConfig: {
      temperature: 0.1,
      maxOutputTokens: 1024,
    },
  });

  const text = result.response.text();
  return parseAIResponse(text);
}

async function extractWithGeminiWithRetry(scrubbedText: string): Promise<AIExtraction> {
  try {
    return await extractWithGemini(scrubbedText);
  } catch (err: unknown) {
    const error = err as { status?: number } | Error;
    const status = "status" in error ? error.status : undefined;

    if (status === 429) {
      console.warn("Gemini quota exceeded, skipping retry, using fallback...");
    }
    throw err;
  }
}

async function extractWithGroq(scrubbedText: string): Promise<AIExtraction> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your-groq-api-key") {
    throw new Error("GROQ_API_KEY not configured");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "mixtral-8x7b-32768",
      messages: [
        {
          role: "system",
          content: "You are a resume parser. Return ONLY valid JSON matching the requested schema.",
        },
        { role: "user", content: EXTRACTION_PROMPT + scrubbedText },
      ],
      temperature: 0.1,
      max_tokens: 1024,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.statusText}`);
  }

  const data = await response.json();
  return parseAIResponse(data.choices[0]?.message?.content || "");
}

function parseAIResponse(text: string): AIExtraction {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON found in AI response");

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    full_name: typeof parsed.full_name === "string" ? parsed.full_name.trim() : "",
    skills: Array.isArray(parsed.skills) ? parsed.skills.filter((s: unknown) => typeof s === "string" && s.trim().length > 0) : [],
    yearsOfExperience: typeof parsed.yearsOfExperience === "number" && !isNaN(parsed.yearsOfExperience) ? parsed.yearsOfExperience : 0,
    latestJobTitle: typeof parsed.latestJobTitle === "string" ? parsed.latestJobTitle.trim() : "",
    location: typeof parsed.location === "string" ? parsed.location.trim() : "",
    summary: typeof parsed.summary === "string" ? parsed.summary.trim() : "",
  };
}

export function extractWithHeuristics(text: string): AIExtraction {
  const skillKeywords = [
    "JavaScript", "TypeScript", "Python", "Java", "Go", "Rust", "C++", "Ruby", "PHP", "Swift",
    "Kotlin", "Scala", "Perl", "Haskell", "Lua", "Dart",
    "React", "Angular", "Vue", "Node.js", "Next.js", "Express", "Django", "Flask", "Spring",
    "ASP.NET", "Ruby on Rails", "Svelte", "jQuery", "Bootstrap",
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "GitHub",
    "GitLab", "Bitbucket", "Jenkins", "CircleCI", "GitHub Actions",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST", "SQL", "SQLite",
    "Oracle", "Cassandra", "DynamoDB", "Firebase", "Supabase",
    "HTML", "CSS", "Sass", "Less", "Tailwind", "Figma", "UI/UX", "Adobe XD", "Sketch",
    "Agile", "Scrum", "Kanban", "Jira", "Confluence",
    "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "TensorFlow", "PyTorch",
    "Keras", "Scikit-learn", "Pandas", "NumPy", "Matplotlib",
    "Data Analysis", "Tableau", "Power BI", "Excel", "Project Management", "Leadership",
    "TypeScript", "C#", ".NET", "Unity", "Unreal",
  ];

  const normalised = text.replace(/\s+/g, " ").toLowerCase();

  const skills = skillKeywords.filter((skill) => {
    const patterns = [
      new RegExp(`\\b${skill.toLowerCase().replace(/[.+?^${}()|[\]\\]/g, "\\$&")}\\b`),
    ];
    if (skill.includes("/")) {
      patterns.push(new RegExp(`\\b${skill.toLowerCase().replace("/", "\\/")}\\b`));
    }
    return patterns.some((p) => p.test(normalised));
  });

  let yearsOfExperience = 0;

  const explicitYearsMatch = normalised.match(/(\d+)\+?\s*years?\s*(?:of)?\s*(?:professional\s+)?experience/);
  if (explicitYearsMatch) {
    yearsOfExperience = parseInt(explicitYearsMatch[1], 10);
  }

  if (yearsOfExperience === 0) {
    const dateRanges = findDateRanges(text);
    if (dateRanges.length > 0) {
      let totalMonths = 0;
      for (const range of dateRanges) {
        totalMonths += range.months;
      }
      yearsOfExperience = Math.round((totalMonths / 12) * 2) / 2;
    }
  }

  if (yearsOfExperience === 0) {
    const hasJobTitles = /(?:engineer|developer|manager|designer|analyst|scientist|consultant|specialist|coordinator|director|architect|administrator)/i.test(text);
    const hasDateIndicators = /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+\d{4}/i.test(text);
    if (hasJobTitles && hasDateIndicators) {
      yearsOfExperience = 1;
    }
  }

  const titlePatterns = [
    /(?:Senior|Staff|Lead|Principal|Junior|Associate|Head of|Director of|VP of|Vice President of)\s+[\w\s]+(?:Engineer|Developer|Manager|Designer|Analyst|Scientist|Director|Coordinator|Specialist|Representative|Consultant|Architect|Administrator)/i,
    /\b(?:Software|Frontend|Backend|Full[-\s]Stack|Data|Machine Learning|DevOps|Cloud|Security|Network|Systems|Embedded|Mobile|QA|Test|Site Reliability|Platform|Product|Web)\s+(?:Engineer|Developer|Manager|Designer|Analyst|Scientist|Architect|Consultant)\b/i,
    /\b(?:Project Manager|Product Manager|Engineering Manager|Technical Lead|Tech Lead|Scrum Master|Business Analyst|Data Analyst|Data Scientist|UX Designer|UI Designer|Graphic Designer|Content Writer|Copywriter|Marketing Manager|Sales Manager|Account Manager|Operations Manager|Financial Analyst|HR Manager|Recruiter)\b/i,
  ];

  let latestJobTitle = "";
  for (const pattern of titlePatterns) {
    const match = text.match(pattern);
    if (match) {
      latestJobTitle = match[0].trim();
      break;
    }
  }

  const locationPatterns = [
    /([A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+)*,\s*[A-Z]{2}(?:\s*\d{5})?)/,
    /([A-Z][a-zA-Z]+(?:[\s-][A-Z][a-zA-Z]+)*,\s*[A-Z][a-zA-Z]+)/,
    /\b(?:San Francisco|Los Angeles|New York|Chicago|Houston|Phoenix|Philadelphia|San Antonio|San Diego|Dallas|Austin|Boston|Seattle|Denver|Atlanta|Miami|Portland|Detroit|Minneapolis|Tampa|Orlando|Charlotte|Sacramento|Pittsburgh|Cincinnati|Columbus|Indianapolis|Las Vegas|Nashville|Memphis|Louisville|Baltimore|Milwaukee|Albuquerque|Tucson|Fresno|Mesa|Colorado Springs|Virginia Beach|Raleigh|Omaha|Long Beach|Oakland|Bakersfield|Tulsa|Honolulu|Anchorage)\b/i,
    /\b(?:Delhi|Mumbai|Bangalore|Bengaluru|Hyderabad|Chennai|Kolkata|Pune|Ahmedabad|Jaipur|Lucknow|Noida|Gurgaon|Surat|Vadodara|Indore|Bhopal|Chandigarh|Nagpur|Thane|Visakhapatnam)\s*,?\s*(?:India)?\b/i,
    /\b(?:London|Manchester|Birmingham|Liverpool|Edinburgh|Glasgow|Leeds|Bristol|Sheffield|Newcastle|Nottingham|Leicester|Brighton)\s*,?\s*(?:UK|United Kingdom|England)?\b/i,
    /\b(?:Berlin|Munich|Hamburg|Cologne|Frankfurt|Stuttgart|Dusseldorf|Leipzig|Dresden|Bonn|Nuremberg)\s*,?\s*(?:Germany)?\b/i,
    /\b(?:Toronto|Vancouver|Montreal|Calgary|Ottawa|Edmonton|Winnipeg|Hamilton|Quebec City|Mississauga|Brampton)\s*,?\s*(?:Canada|ON|BC|QC|AB|MB)?\b/i,
    /\b(?:Sydney|Melbourne|Brisbane|Perth|Adelaide|Gold Coast|Canberra|Newcastle|Hobart)\s*,?\s*(?:Australia|NSW|VIC|QLD|WA|SA)?\b/i,
    /\b(?:Tokyo|Osaka|Kyoto|Yokohama|Nagoya|Sapporo|Kobe|Fukuoka|Kawasaki)\s*,?\s*(?:Japan)?\b/i,
    /\b(?:Singapore|Dubai|Paris|Zurich|Amsterdam|Stockholm|Copenhagen|Helsinki|Oslo|Brussels|Vienna|Madrid|Barcelona|Rome|Milan|Prague|Warsaw|Budapest|Dublin|Lisbon|Istanbul|Seoul|Taipei|Hong Kong|Kuala Lumpur|Bangkok|Ho Chi Minh City|Jakarta|Manila|Mumbai|New Delhi)\b/i,
  ];

  let location = "";
  for (const pattern of locationPatterns) {
    const match = text.match(pattern);
    if (match) {
      location = match[0].trim();
      break;
    }
  }

  const summary = `Extracted profile with ${skills.length} identified skills and ${yearsOfExperience > 0 ? `${yearsOfExperience} years of` : "entry-level"} experience.`;

  return { full_name: "", skills, yearsOfExperience, latestJobTitle, location, summary };
}

export async function extractWithAI(scrubbedText: string): Promise<AIExtraction> {
  try {
    return await extractWithGeminiWithRetry(scrubbedText);
  } catch (geminiError) {
    console.error("Gemini extraction failed, trying Groq fallback:", geminiError);

    try {
      return await extractWithGroq(scrubbedText);
    } catch (groqError) {
      console.error("Groq fallback also failed:", groqError);
      console.warn("Both AI providers failed. Falling back to heuristic extraction.");
      return extractWithHeuristics(scrubbedText);
    }
  }
}

function findDateRanges(text: string): { months: number }[] {
  const ranges: { months: number }[] = [];
  const now = new Date(2026, 5, 29);

  const monthNames: Record<string, number> = {
    jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
    apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
    aug: 7, august: 7, sep: 8, september: 8, oct: 9, october: 9,
    nov: 10, november: 10, dec: 11, december: 11,
  };

  const monthYearPattern = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(\d{4})\b/gi;
  const yearOnlyPattern = /\b(\d{4})\b/g;
  const yearRangePattern = /(\d{4})\s*(?:-|–|to)\s*(\d{4}|Present|Current|Now)\b/gi;
  const monthYearRangePattern = /((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4})\s*(?:-|–|to)\s*((?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{4}|Present|Current|Now)/gi;

  const yearRanges: { startYear: number; endYear: number }[] = [];
  let yrMatch: RegExpExecArray | null;
  while ((yrMatch = yearRangePattern.exec(text)) !== null) {
    const startYear = parseInt(yrMatch[1], 10);
    const endStr = yrMatch[2].toLowerCase();
    const endYear = (endStr === "present" || endStr === "current" || endStr === "now")
      ? now.getFullYear()
      : parseInt(endStr, 10);
    if (!isNaN(startYear) && !isNaN(endYear) && startYear >= 1990 && endYear >= startYear && endYear <= now.getFullYear() + 1) {
      yearRanges.push({ startYear, endYear });
    }
  }

  for (const range of yearRanges) {
    ranges.push({ months: (range.endYear - range.startYear) * 12 });
  }

  if (ranges.length === 0) {
    const yearsFound: number[] = [];
    let yMatch: RegExpExecArray | null;
    while ((yMatch = yearOnlyPattern.exec(text)) !== null) {
      const y = parseInt(yMatch[1], 10);
      if (y >= 1990 && y <= now.getFullYear()) {
        yearsFound.push(y);
      }
    }
    if (yearsFound.length >= 2) {
      const minYear = Math.min(...yearsFound);
      const maxYear = Math.max(...yearsFound);
      const diff = maxYear - minYear;
      if (diff > 0 && diff <= 50) {
        ranges.push({ months: diff * 12 });
      }
    }
  }

  return ranges;
}
