/**
 * Seed script: Generates 30 realistic fake candidates.
 * Run with: npx ts-node --compiler-options '{"module":"commonjs"}' scripts/seed.ts
 * Or copy the SQL output and run in Supabase SQL Editor.
 */

const candidates = [
  { name: "Alice Chen", email: "alice.chen@email.com", phone: "+1-415-555-0101", linkedin: "https://linkedin.com/in/alicechen", title: "Senior Software Engineer", experience: 8, location: "San Francisco, CA", skills: ["TypeScript", "React", "Node.js", "AWS", "PostgreSQL", "Docker"] },
  { name: "Bob Martinez", email: "bob.martinez@email.com", phone: "+1-212-555-0102", linkedin: "https://linkedin.com/in/bobmartinez", title: "Product Manager", experience: 6, location: "New York, NY", skills: ["Product Strategy", "Agile", "Analytics", "A/B Testing", "Roadmapping"] },
  { name: "Carol Johnson", email: "carol.j@email.com", phone: "+1-312-555-0103", linkedin: "https://linkedin.com/in/caroljohnson", title: "UX Designer", experience: 5, location: "Chicago, IL", skills: ["Figma", "User Research", "Prototyping", "Design Systems", "Accessibility"] },
  { name: "David Kim", email: "david.kim@email.com", phone: "+1-206-555-0104", linkedin: "https://linkedin.com/in/davidkim", title: "Junior Software Engineer", experience: 1, location: "Seattle, WA", skills: ["JavaScript", "Python", "HTML", "CSS", "Git"] },
  { name: "Eva Schmidt", email: "eva.schmidt@email.com", phone: "+1-617-555-0105", linkedin: "https://linkedin.com/in/evaschmidt", title: "Sales Director", experience: 12, location: "Boston, MA", skills: ["Enterprise Sales", "CRM", "Negotiation", "Team Leadership", "Forecasting"] },
  { name: "Frank Williams", email: "frank.w@email.com", phone: "+1-303-555-0106", linkedin: "https://linkedin.com/in/frankwilliams", title: "HR Manager", experience: 7, location: "Denver, CO", skills: ["Recruiting", "Employee Relations", "HRIS", "Compensation", "Compliance"] },
  { name: "Grace Lee", email: "grace.lee@email.com", phone: "+1-415-555-0107", linkedin: "https://linkedin.com/in/gracelee", title: "DevOps Engineer", experience: 6, location: "San Francisco, CA", skills: ["Kubernetes", "Terraform", "CI/CD", "AWS", "Linux", "Prometheus"] },
  { name: "Henry Patel", email: "henry.p@email.com", phone: "+1-512-555-0108", linkedin: "https://linkedin.com/in/henrypatel", title: "Data Scientist", experience: 4, location: "Austin, TX", skills: ["Python", "Machine Learning", "TensorFlow", "SQL", "Statistics", "Tableau"] },
  { name: "Iris Thompson", email: "iris.t@email.com", phone: "+1-310-555-0109", linkedin: "https://linkedin.com/in/iristhompson", title: "Marketing Manager", experience: 5, location: "Los Angeles, CA", skills: ["Digital Marketing", "SEO", "Content Strategy", "Google Analytics", "Social Media"] },
  { name: "Jack Brown", email: "jack.b@email.com", phone: "+1-404-555-0110", linkedin: "https://linkedin.com/in/jackbrown", title: "Operations Manager", experience: 9, location: "Atlanta, GA", skills: ["Process Improvement", "Supply Chain", "Six Sigma", "ERP", "Project Management"] },
  { name: "Karen Davis", email: "karen.d@email.com", phone: "+1-206-555-0111", linkedin: "https://linkedin.com/in/karendavis", title: "Senior Product Manager", experience: 10, location: "Portland, OR", skills: ["Product Management", "User Research", "SQL", "Product Analytics", "Leadership"] },
  { name: "Leo Garcia", email: "leo.g@email.com", phone: "+1-214-555-0112", linkedin: "https://linkedin.com/in/leogarcia", title: "Full Stack Developer", experience: 3, location: "Dallas, TX", skills: ["React", "Node.js", "MongoDB", "TypeScript", "GraphQL"] },
  { name: "Mia Anderson", email: "mia.a@email.com", phone: "+1-612-555-0113", linkedin: "https://linkedin.com/in/miaanderson", title: "Graphic Designer", experience: 4, location: "Minneapolis, MN", skills: ["Adobe Creative Suite", "Illustrator", "Photoshop", "Typography", "Branding"] },
  { name: "Noah Taylor", email: "noah.t@email.com", phone: "+1-305-555-0114", linkedin: "https://linkedin.com/in/noahtaylor", title: "Staff Software Engineer", experience: 14, location: "Miami, FL", skills: ["Java", "Spring Boot", "Microservices", "Kafka", "Redis", "System Design"] },
  { name: "Olivia Wilson", email: "olivia.w@email.com", phone: "+1-917-555-0115", linkedin: "https://linkedin.com/in/oliviawilson", title: "Recruiter", experience: 3, location: "New York, NY", skills: ["Talent Acquisition", "Interviewing", "ATS", "Sourcing", "Employer Branding"] },
  { name: "Peter Jackson", email: "peter.j@email.com", phone: "+1-415-555-0116", linkedin: "https://linkedin.com/in/peterjackson", title: "Engineering Manager", experience: 11, location: "San Francisco, CA", skills: ["Engineering Management", "Agile", "Code Review", "Architecture", "Mentoring"] },
  { name: "Quinn Harris", email: "quinn.h@email.com", phone: "+1-718-555-0117", linkedin: "https://linkedin.com/in/quinnharris", title: "Junior Data Analyst", experience: 1, location: "Brooklyn, NY", skills: ["SQL", "Excel", "Python", "R", "Data Visualization"] },
  { name: "Rachel Green", email: "rachel.g@email.com", phone: "+1-312-555-0118", linkedin: "https://linkedin.com/in/rachelgreen", title: "VP of Sales", experience: 15, location: "Chicago, IL", skills: ["Sales Strategy", "Revenue Operations", "Team Building", "CRM", "Contract Negotiation"] },
  { name: "Sam Clark", email: "sam.clark@email.com", phone: "+1-206-555-0119", linkedin: "https://linkedin.com/in/samclark", title: "Backend Developer", experience: 5, location: "Seattle, WA", skills: ["Go", "Python", "PostgreSQL", "gRPC", "Redis", "Docker"] },
  { name: "Tina Moore", email: "tina.m@email.com", phone: "+1-404-555-0120", linkedin: "https://linkedin.com/in/tinamoore", title: "HR Coordinator", experience: 2, location: "Atlanta, GA", skills: ["HR Administration", "Onboarding", "Payroll", "Benefits", "Compliance"] },
  { name: "Uma Patel", email: "uma.p@email.com", phone: "+1-510-555-0121", linkedin: "https://linkedin.com/in/umapatel", title: "Machine Learning Engineer", experience: 4, location: "Oakland, CA", skills: ["PyTorch", "NLP", "Computer Vision", "MLOps", "Python", "AWS"] },
  { name: "Victor Cruz", email: "victor.c@email.com", phone: "+1-210-555-0122", linkedin: "https://linkedin.com/in/victorcruz", title: "IT Support Specialist", experience: 3, location: "San Antonio, TX", skills: ["IT Support", "Networking", "Active Directory", "Troubleshooting", "Customer Service"] },
  { name: "Wendy Zhang", email: "wendy.z@email.com", phone: "+1-408-555-0123", linkedin: "https://linkedin.com/in/wendyzhang", title: "Senior Frontend Engineer", experience: 7, location: "San Jose, CA", skills: ["React", "TypeScript", "Next.js", "CSS", "Storybook", "Testing"] },
  { name: "Xander Brooks", email: "xander.b@email.com", phone: "+1-503-555-0124", linkedin: "https://linkedin.com/in/xanderbrooks", title: "Product Designer", experience: 6, location: "Portland, OR", skills: ["Figma", "UX Design", "Design Systems", "Prototyping", "User Testing"] },
  { name: "Yara Ali", email: "yara.a@email.com", phone: "+1-313-555-0125", linkedin: "https://linkedin.com/in/yaraali", title: "Business Analyst", experience: 4, location: "Detroit, MI", skills: ["Requirements Analysis", "SQL", "Tableau", "Process Modeling", "Agile"] },
  { name: "Zach Miller", email: "zach.m@email.com", phone: "+1-602-555-0126", linkedin: "https://linkedin.com/in/zachmiller", title: "Junior Developer", experience: 0, location: "Phoenix, AZ", skills: ["JavaScript", "HTML", "CSS", "React", "Git"] },
  { name: "Amber Scott", email: "amber.s@email.com", phone: "+1-615-555-0127", linkedin: "https://linkedin.com/in/amberscott", title: "Sales Representative", experience: 2, location: "Nashville, TN", skills: ["Cold Calling", "CRM", "Lead Generation", "Product Demos", "Pipeline Management"] },
  { name: "Blake Turner", email: "blake.t@email.com", phone: "+1-704-555-0128", linkedin: "https://linkedin.com/in/blaketurner", title: "Systems Administrator", experience: 8, location: "Charlotte, NC", skills: ["Linux", "Windows Server", "Networking", "AWS", "Ansible", "Bash"] },
  { name: "Chloe White", email: "chloe.w@email.com", phone: "+1-216-555-0129", linkedin: "https://linkedin.com/in/chloewhite", title: "Content Strategist", experience: 5, location: "Cleveland, OH", skills: ["Content Strategy", "Copywriting", "SEO", "WordPress", "Analytics"] },
  { name: "Dylan Foster", email: "dylan.f@email.com", phone: "+1-832-555-0130", linkedin: "https://linkedin.com/in/dylanfoster", title: "Senior Data Engineer", experience: 9, location: "Houston, TX", skills: ["Spark", "Airflow", "Snowflake", "dbt", "Python", "AWS"] },
];

function generateResumeText(c: typeof candidates[0]): string {
  const careerGap = c.experience < 3 ? " (with a 6-month career break for travel)" : "";
  const summary = `Experienced ${c.title.toLowerCase()} with ${c.experience} years in the industry${careerGap}. Skilled in ${c.skills.join(", ")}.`;
  return `${c.name}
${c.email}
${c.phone}
${c.linkedin}
GitHub: https://github.com/${c.name.toLowerCase().replace(" ", "")}

PROFESSIONAL SUMMARY
${summary}

EXPERIENCE
${c.title} | ${c.location}
${new Date().getFullYear() - c.experience - 2} - Present
- Led key initiatives and delivered results using ${c.skills.slice(0, 3).join(", ")}

EDUCATION
Bachelor of Science
University of ${c.location.split(",")[0]}

SKILLS
${c.skills.join(", ")}

CERTIFICATIONS
- Professional Certification in ${c.skills[0]}
`;
}

function generateSQL(): string {
  let sql = `INSERT INTO candidates (contact_info, ai_extraction, raw_scrubbed_text, filename, upload_date) VALUES\n`;
  const values = candidates.map((c, i) => {
    const contactInfo = { name: c.name, email: c.email, phone: c.phone, linkedinUrl: c.linkedin };
    const aiExtraction = { skills: c.skills, yearsOfExperience: c.experience, latestJobTitle: c.title, location: c.location, summary: `Experienced ${c.title.toLowerCase()} with ${c.experience} years in the industry. Proven track record in delivering high-quality results.` };
    const rawText = generateResumeText(c).replace(/[^\x20-\x7E\n]/g, "").replace(/'/g, "''");
    const date = new Date();
    date.setDate(date.getDate() - (30 - i));
    return `($${i + 1}::jsonb, $${i + 31}::jsonb, $${i + 61}::text, 'resume_${c.name.toLowerCase().replace(/\s/g, "_")}.pdf', '${date.toISOString()}')`;
  });
  sql += values.join(",\n") + ";";
  return sql;
}

// Export for use with parameterized queries
export { candidates, generateResumeText, generateSQL };
