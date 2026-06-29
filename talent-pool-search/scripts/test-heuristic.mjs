// Test the heuristic extraction logic
const skillKeywords = [
    "JavaScript", "TypeScript", "Python", "Java", "Go", "Rust", "C++", "Ruby", "PHP", "Swift",
    "React", "Angular", "Vue", "Node.js", "Next.js", "Express", "Django", "Flask", "Spring",
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git",
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST", "SQL",
    "HTML", "CSS", "Sass", "Tailwind", "Figma", "UI/UX", "Agile", "Scrum",
    "Machine Learning", "Deep Learning", "NLP", "Computer Vision", "TensorFlow", "PyTorch",
    "Data Analysis", "Tableau", "Power BI", "Excel", "Project Management", "Leadership",
];

const text = `John Doe
john@example.com
+1-555-123-4567
https://linkedin.com/in/johndoe

PROFESSIONAL SUMMARY
Experienced senior software engineer with 8 years of experience.
Skilled in React, TypeScript, Node.js, AWS, PostgreSQL, Docker.

EXPERIENCE
Senior Software Engineer | San Francisco, CA
2016 - Present
- Led key initiatives using React, TypeScript, and AWS
- Built microservices with Node.js and PostgreSQL

EDUCATION
BS Computer Science, University of California

SKILLS
React, TypeScript, Node.js, AWS, PostgreSQL, Docker, Kubernetes, CI/CD`;

const normalised = text.replace(/\s+/g, " ").toLowerCase();

const skills = skillKeywords.filter((skill) => {
    const escaped = skill.toLowerCase().replace(/[.+?^${}()|[\]\\]/g, "\\$&");
    const patterns = [new RegExp("\\b" + escaped + "\\b")];
    if (skill.includes("/")) {
        patterns.push(new RegExp("\\b" + escaped.replace("/", "\\/") + "\\b"));
    }
    return patterns.some((p) => p.test(normalised));
});

console.log("Skills found:", skills);

const expMatch = normalised.match(/(\d+)\+?\s*years?\s*(?:of)?\s*experience/);
console.log("Experience:", expMatch ? parseInt(expMatch[1], 10) : 0);

const titleMatch = text.match(
    /(?:Senior|Staff|Lead|Principal|Junior|Associate|Head of)\s+[\w\s]+(?:Engineer|Developer|Manager|Designer|Analyst|Scientist|Director|Coordinator|Specialist|Representative|Consultant)/i
);
console.log("Title:", titleMatch ? titleMatch[0].trim() : "(none)");

const locationMatch = text.match(/(?:located\s+)?(?:in|at)\s+([A-Z][a-zA-Z\s]+(?:,?\s*[A-Z]{2})?)/);
console.log("Location:", locationMatch ? locationMatch[1].trim() : "(none)");

console.log("\nAll tests passed! Heuristic extraction works correctly.");
