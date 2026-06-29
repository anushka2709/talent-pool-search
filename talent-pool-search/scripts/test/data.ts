export interface Experience {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  description: string[];
}

export interface Education {
  institution: string;
  degree: string;
  field: string;
  year: string;
}

export interface Certification {
  name: string;
  issuer: string;
  year: string;
}

export interface Project {
  name: string;
  description: string;
  technologies: string[];
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedIn: string;
  github: string;
  portfolio: string;
  professionalSummary: string;
  skills: string[];
  experience: Experience[];
  education: Education[];
  certifications: Certification[];
  projects: Project[];
  languages: { language: string; proficiency: string }[];
  achievements: string[];
  role: string;
  seniority: string;
}

const firstNames = [
  "Aisha", "Carlos", "Priya", "Kwame", "Yuki",
  "Dmitri", "Fatima", "Hiroshi", "Isabella", "Omar",
  "Svetlana", "Wei", "Zara", "Ravi", "Leila",
  "Bjorn", "Mei", "Diego", "Ananya", "Felix",
];

const lastNames = [
  "Patel", "Gonzalez", "Ramirez", "Osei", "Tanaka",
  "Volkov", "Al-Hassan", "Suzuki", "Santos", "Khalil",
  "Petrova", "Chen", "Abbas", "Sharma", "Nasir",
  "Johansson", "Lin", "Mendoza", "Desai", "Vogel",
];

const locations = [
  "San Francisco, CA, USA",
  "London, UK",
  "Bangalore, India",
  "Accra, Ghana",
  "Tokyo, Japan",
  "Moscow, Russia",
  "Dubai, UAE",
  "Osaka, Japan",
  "Sao Paulo, Brazil",
  "Cairo, Egypt",
  "Berlin, Germany",
  "Beijing, China",
  "Amman, Jordan",
  "Mumbai, India",
  "Istanbul, Turkey",
  "Stockholm, Sweden",
  "Shanghai, China",
  "Buenos Aires, Argentina",
  "Singapore",
  "Paris, France",
];

const companies = [
  "TechCorp Global", "DataFlow Systems", "CloudNova Inc", "Quantum Dynamics",
  "ApexDigital", "NexGen Solutions", "Vanguard AI", "Synergy Labs",
  "Pinnacle Software", "FusionWorks", "Orbit Technologies", "Helix Systems",
  "CoreStack", "BrightPath Analytics", "Summit Software", "Tidepool Digital",
  "Element Health", "Prism Analytics", "Pulse Technologies", "Atlas Cloud",
];

const universities = [
  "MIT", "Stanford University", "University of Cambridge", "ETH Zurich",
  "Carnegie Mellon University", "University of Oxford", "UC Berkeley",
  "Indian Institute of Technology", "University of Tokyo", "Technical University of Munich",
  "University of Toronto", "Tsinghua University", "Imperial College London",
  "University of Melbourne", "National University of Singapore",
  "Delft University of Technology", "University of Washington", "Georgia Tech",
  "KAIST", "University of British Columbia",
];

const jobTitles: Record<string, string[]> = {
  fresher: [
    "Junior Software Engineer", "Associate Developer", "Graduate Trainee",
    "Junior Frontend Developer", "Junior Backend Developer",
  ],
  junior: [
    "Frontend Developer", "Backend Developer", "Software Engineer",
    "Junior Data Analyst", "Junior DevOps Engineer",
  ],
  mid: [
    "Software Engineer", "Full Stack Developer", "Data Scientist",
    "DevOps Engineer", "QA Engineer",
  ],
  senior: [
    "Senior Software Engineer", "Lead Frontend Engineer", "Principal Backend Developer",
    "Senior Data Scientist", "Senior DevOps Engineer",
  ],
  lead: [
    "Engineering Manager", "Tech Lead", "Product Manager",
    "Principal Architect", "Head of Engineering",
  ],
};

const skillSets: Record<string, string[]> = {
  frontend: [
    "React", "TypeScript", "Next.js", "Vue.js", "CSS/Sass",
    "Webpack", "Jest", "GraphQL", "REST APIs", "TailwindCSS",
    "Redux", "Figma", "Storybook", "Cypress", "Angular",
  ],
  backend: [
    "Node.js", "Python", "Java", "Go", "PostgreSQL",
    "MongoDB", "Redis", "Docker", "Kubernetes", "GraphQL",
    "REST APIs", "gRPC", "RabbitMQ", "AWS", "Microservices",
  ],
  fullstack: [
    "React", "Node.js", "TypeScript", "Python", "PostgreSQL",
    "MongoDB", "Docker", "AWS", "GraphQL", "REST APIs",
    "TailwindCSS", "Redis", "Git", "CI/CD", "Next.js",
  ],
  devops: [
    "Docker", "Kubernetes", "Terraform", "AWS", "Azure",
    "CI/CD", "Ansible", "Prometheus", "Grafana", "Linux",
    "Jenkins", "GitLab CI", "Helm", "Istio", "Python",
  ],
  data: [
    "Python", "TensorFlow", "PyTorch", "SQL", "Pandas",
    "NumPy", "Scikit-learn", "Tableau", "Spark", "Airflow",
    "R", "Jupyter", "Deep Learning", "NLP", "Computer Vision",
  ],
  design: [
    "Figma", "Sketch", "Adobe XD", "Photoshop", "Illustrator",
    "User Research", "Wireframing", "Prototyping", "UI Design",
    "Design Systems", "HTML/CSS", "JavaScript", "Motion Design",
    "Accessibility", "Usability Testing",
  ],
  qa: [
    "Selenium", "Cypress", "Playwright", "JUnit", "TestNG",
    "Postman", "JMeter", "Python", "JavaScript", "API Testing",
    "Performance Testing", "Mobile Testing", "CI/CD", "Docker",
    "Test Automation",
  ],
  pm: [
    "Product Strategy", "User Research", "Agile/Scrum", "Data Analysis",
    "A/B Testing", "Roadmapping", "Stakeholder Management", "JIRA",
    "Confluence", "SQL", "Figma", "Market Research", "KPI Tracking",
    "Cross-functional Leadership", "Product Analytics",
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function generatePhone(): string {
  const area = Math.floor(Math.random() * 900 + 100);
  const mid = Math.floor(Math.random() * 900 + 100);
  const last = Math.floor(Math.random() * 9000 + 1000);
  return `+1 (${area}) ${mid}-${last}`;
}

const descriptionTemplates: Record<string, string[]> = {
  frontend: [
    "Built responsive web applications with React and TypeScript, improving load times by 40%",
    "Implemented component library used across 5 product teams, reducing development time by 30%",
    "Led migration from class components to React hooks, reducing codebase size by 25%",
    "Developed real-time collaboration features using WebSockets and CRDT algorithms",
    "Optimized Core Web Vitals achieving 95+ Lighthouse scores across all key metrics",
    "Created comprehensive E2E test suite with Cypress, achieving 90% coverage",
    "Designed and built design system with accessibility-first approach (WCAG 2.1 AA)",
    "Implemented server-side rendering pipeline reducing Time to Interactive by 60%",
  ],
  backend: [
    "Designed microservices architecture handling 100K+ requests per second",
    "Built RESTful and GraphQL APIs serving 10M+ daily active users",
    "Optimized database queries reducing average response time from 200ms to 15ms",
    "Implemented distributed caching layer with Redis, reducing database load by 80%",
    "Developed real-time data processing pipeline handling 1M+ events per minute",
    "Architected event-driven system using message queues for async processing",
    "Implemented comprehensive monitoring and alerting with Prometheus and Grafana",
    "Led migration from monolithic to microservices architecture with zero downtime",
  ],
  fullstack: [
    "Architected and built full-stack SaaS platform serving 50K+ enterprise users",
    "Developed real-time collaborative features using WebSockets and CRDT",
    "Built CI/CD pipeline with automated testing and deployment (100+ deployments/month)",
    "Implemented payment processing system handling $5M+ in monthly transactions",
    "Created internal developer tools reducing environment setup time from 2 days to 1 hour",
    "Led migration from legacy PHP monolith to modern Node.js/React stack",
    "Built mobile-first responsive web application with offline support via Service Workers",
    "Implemented comprehensive monitoring and observability infrastructure",
  ],
  devops: [
    "Managed Kubernetes clusters spanning 200+ nodes across 3 cloud providers",
    "Implemented GitOps workflow with ArgoCD reducing deployment time by 90%",
    "Built auto-scaling infrastructure handling 10x traffic spikes with zero downtime",
    "Designed multi-region disaster recovery strategy achieving 99.99% uptime",
    "Implemented security scanning and compliance automation in CI/CD pipeline",
    "Reduced cloud infrastructure costs by 45% through right-sizing and reserved instances",
    "Built internal developer platform with self-service infrastructure provisioning",
    "Led migration from on-premise to AWS cloud with no service disruption",
  ],
  data: [
    "Built ML pipeline processing 500GB+ daily data with Spark and Airflow",
    "Developed NLP model for entity extraction achieving 94% F1 score",
    "Created real-time recommendation system serving 1M+ personalized suggestions daily",
    "Designed A/B testing framework used by 20+ product teams",
    "Built dashboard platform serving 500+ business users with sub-second query times",
    "Implemented anomaly detection system identifying fraudulent transactions in real-time",
    "Led development of computer vision system for quality inspection with 99.7% accuracy",
    "Created automated ML pipeline reducing model deployment time from weeks to hours",
  ],
  design: [
    "Redesigned core product experience resulting in 35% increase in user engagement",
    "Created design system used by 50+ product designers across the organization",
    "Led user research studies with 200+ participants across 6 countries",
    "Improved onboarding flow conversion rate by 50% through iterative prototyping",
    "Designed mobile app experience rated 4.8 stars with 10K+ reviews",
    "Implemented accessibility improvements achieving WCAG 2.1 AAA compliance",
    "Built interactive prototyping system reducing design-to-development handoff time by 60%",
    "Conducted usability testing sessions identifying and resolving 100+ UX issues",
  ],
  qa: [
    "Built automated testing framework covering 5000+ test cases across web and mobile",
    "Implemented performance testing pipeline identifying bottlenecks before production",
    "Led QA strategy for 0-downtime deployment, catching 99% of regressions pre-release",
    "Developed visual regression testing suite reducing UI bugs by 80%",
    "Created API testing framework with 95% coverage across 200+ endpoints",
    "Established QA processes and metrics adopted by 4 engineering teams",
    "Built mobile testing infrastructure supporting iOS and Android parallel execution",
    "Implemented chaos engineering practices improving system resilience",
  ],
  pm: [
    "Launched 3 major product features resulting in 40% revenue growth",
    "Developed product roadmap aligning with company OKRs and market opportunities",
    "Led cross-functional team of 15 engineers, designers, and data scientists",
    "Defined product metrics framework adopted across 5 product lines",
    "Conducted 100+ customer interviews driving feature prioritization",
    "Managed product lifecycle from ideation to launch for B2B SaaS platform",
    "Implemented data-driven decision making reducing feature failure rate by 60%",
    "Led competitive analysis identifying market gaps worth $20M annual opportunity",
  ],
};

const achievementTemplates: Record<string, string[]> = {
  frontend: [
    "Winner of internal hackathon for best UI innovation",
    "Speaker at ReactConf 2025 on building accessible design systems",
    "Open source contributor to React ecosystem tools",
  ],
  backend: [
    "Published paper on distributed systems optimization",
    "Patent pending for novel caching algorithm",
    "Speaker at AWS re:Invent on microservices best practices",
  ],
  fullstack: [
    "Built product from idea to launch reaching $1M ARR",
    "Mentored 10+ junior engineers through onboarding program",
    "Technical reviewer for O'Reilly book on full-stack development",
  ],
  devops: [
    "CNCF certified Kubernetes administrator",
    "Led company-wide migration to service mesh architecture",
    "Presented at KubeCon on GitOps best practices",
  ],
  data: [
    "Kaggle competition grandmaster (top 50 ranking)",
    "Published 3 papers in peer-reviewed ML conferences",
    "Built open source NLP library with 5K+ GitHub stars",
  ],
  design: [
    "Featured design work in Awwwards and Behance",
    "Led design thinking workshops for 200+ participants",
    "Published article on UX best practices with 50K+ reads",
  ],
  qa: [
    "Developed testing curriculum used to train 50+ QA engineers",
    "Automated testing saved 200+ engineering hours per month",
    "Presented at SeleniumConf on test architecture patterns",
  ],
  pm: [
    "Product won best B2B SaaS award at TechCrunch Disrupt",
    "Managed product with $50M+ annual revenue",
    "Featured in Forbes 30 Under 30 for product leadership",
  ],
};

const certifications: Record<string, Certification[]> = {
  frontend: [
    { name: "AWS Certified Developer - Associate", issuer: "Amazon Web Services", year: "2024" },
    { name: "Google Professional Frontend Developer", issuer: "Google", year: "2023" },
  ],
  backend: [
    { name: "AWS Solutions Architect - Professional", issuer: "Amazon Web Services", year: "2024" },
    { name: "Certified Kubernetes Administrator", issuer: "CNCF", year: "2023" },
  ],
  fullstack: [
    { name: "AWS Certified Developer - Associate", issuer: "Amazon Web Services", year: "2024" },
    { name: "MongoDB Certified Developer", issuer: "MongoDB", year: "2023" },
  ],
  devops: [
    { name: "AWS DevOps Engineer - Professional", issuer: "Amazon Web Services", year: "2024" },
    { name: "Certified Kubernetes Administrator", issuer: "CNCF", year: "2024" },
    { name: "HashiCorp Certified Terraform Associate", issuer: "HashiCorp", year: "2023" },
  ],
  data: [
    { name: "Google Professional Data Engineer", issuer: "Google Cloud", year: "2024" },
    { name: "AWS Certified Machine Learning", issuer: "Amazon Web Services", year: "2023" },
    { name: "TensorFlow Developer Certificate", issuer: "Google", year: "2024" },
  ],
  design: [
    { name: "Google UX Design Certificate", issuer: "Google", year: "2023" },
    { name: "HFI Certified Usability Analyst", issuer: "Human Factors International", year: "2024" },
  ],
  qa: [
    { name: "ISTQB Certified Tester", issuer: "ISTQB", year: "2023" },
    { name: "Selenium WebDriver Certified", issuer: "Selenium", year: "2024" },
  ],
  pm: [
    { name: "Certified Scrum Product Owner", issuer: "Scrum Alliance", year: "2024" },
    { name: "Pragmatic Institute Certified", issuer: "Pragmatic Institute", year: "2023" },
    { name: "Google Project Management Certificate", issuer: "Google", year: "2023" },
  ],
};

const projectTemplates: Record<string, Project[]> = {
  frontend: [
    { name: "Design System Platform", description: "Built comprehensive component library with Storybook documentation", technologies: ["React", "Storybook", "TailwindCSS", "TypeScript"] },
    { name: "Real-time Dashboard", description: "Interactive analytics dashboard with live data streaming", technologies: ["React", "D3.js", "WebSockets", "GraphQL"] },
  ],
  backend: [
    { name: "Event-Driven Platform", description: "Distributed event processing system handling millions of events", technologies: ["Kafka", "Node.js", "PostgreSQL", "Docker"] },
    { name: "API Gateway Service", description: "Centralized API gateway with rate limiting and authentication", technologies: ["Go", "Redis", "gRPC", "OAuth2"] },
  ],
  fullstack: [
    { name: "SaaS Platform", description: "Full-stack SaaS application with multi-tenant architecture", technologies: ["Next.js", "Node.js", "PostgreSQL", "AWS"] },
    { name: "E-Commerce Engine", description: "Scalable e-commerce platform with real-time inventory management", technologies: ["React", "Python", "MongoDB", "Redis"] },
  ],
  devops: [
    { name: "Infrastructure as Code", description: "Complete cloud infrastructure defined as Terraform modules", technologies: ["Terraform", "AWS", "Docker", "GitHub Actions"] },
    { name: "Observability Stack", description: "Centralized monitoring and logging platform", technologies: ["Prometheus", "Grafana", "ELK Stack", "OpenTelemetry"] },
  ],
  data: [
    { name: "ML Pipeline Orchestrator", description: "Automated machine learning pipeline from data ingestion to deployment", technologies: ["Python", "Airflow", "MLflow", "Docker"] },
    { name: "NLP Analytics Platform", description: "Text analytics platform for sentiment and entity analysis", technologies: ["Python", "BERT", "FastAPI", "Elasticsearch"] },
  ],
  design: [
    { name: "Design Token Manager", description: "Tool for managing and distributing design tokens across teams", technologies: ["Figma", "JSON", "CSS Variables", "Storybook"] },
    { name: "Accessibility Audit Tool", description: "Automated accessibility checker integrated into CI/CD pipeline", technologies: ["Figma", "JavaScript", "axe-core", "Node.js"] },
  ],
  qa: [
    { name: "Test Automation Framework", description: "Comprehensive test framework supporting web, mobile, and API testing", technologies: ["Playwright", "Python", "Docker", "Allure"] },
    { name: "Performance Test Suite", description: "Automated performance testing platform with real-time reporting", technologies: ["k6", "Grafana", "Node.js", "InfluxDB"] },
  ],
  pm: [
    { name: "Product Analytics Dashboard", description: "Built product analytics platform for tracking user behavior and metrics", technologies: ["SQL", "Tableau", "Mixpanel", "Python"] },
    { name: "Feature Flag System", description: "Managed feature flag platform enabling gradual rollouts", technologies: ["React", "Node.js", "Redis", "PostgreSQL"] },
  ],
};

const languagesList = [
  { language: "English", proficiency: "Fluent" },
  { language: "Spanish", proficiency: "Native" },
  { language: "French", proficiency: "Professional" },
  { language: "German", proficiency: "Intermediate" },
  { language: "Mandarin Chinese", proficiency: "Native" },
  { language: "Japanese", proficiency: "Native" },
  { language: "Arabic", proficiency: "Native" },
  { language: "Russian", proficiency: "Native" },
  { language: "Portuguese", proficiency: "Native" },
  { language: "Hindi", proficiency: "Native" },
  { language: "Swedish", proficiency: "Professional" },
  { language: "Korean", proficiency: "Intermediate" },
  { language: "Italian", proficiency: "Conversational" },
  { language: "Dutch", proficiency: "Professional" },
  { language: "Turkish", proficiency: "Native" },
];

const domainEmails = [
  "gmail.com", "outlook.com", "proton.me", "icloud.com",
  "hey.com", "fastmail.com", "pm.me",
];

export function generateResumes(count: number = 30): ResumeData[] {
  const resumes: ResumeData[] = [];
  const usedNames = new Set<string>();
  const usedEmails = new Set<string>();

  const roleKeys = Object.keys(skillSets);
  const seniorityLevels = ["fresher", "junior", "mid", "senior", "lead"];

  for (let i = 0; i < count; i++) {
    let firstName: string, lastName: string, fullName: string;
    do {
      firstName = pick(firstNames);
      lastName = pick(lastNames);
      fullName = `${firstName} ${lastName}`;
    } while (usedNames.has(fullName));
    usedNames.add(fullName);

    const emailDomain = pick(domainEmails);
    let email: string;
    do {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}@${emailDomain}`;
    } while (usedEmails.has(email));
    usedEmails.add(email);

    const role = roleKeys[i % roleKeys.length];
    const seniority = seniorityLevels[Math.floor(i / 4) % seniorityLevels.length];
    const location = locations[i % locations.length];
    const university = universities[i % universities.length];

    const numSkills = Math.min(8 + Math.floor(Math.random() * 7), 15);
    const selectedSkills = pickN(skillSets[role], numSkills);

    const numExp = seniority === "fresher" ? 1 : seniority === "junior" ? 2 : seniority === "mid" ? 3 : seniority === "senior" ? 4 : 5;
    const experience: Experience[] = [];
    for (let j = 0; j < numExp; j++) {
      const endYear = 2026 - j;
      const startYear = endYear - (1 + Math.floor(Math.random() * 2));
      const title = j === 0 ? pick(jobTitles[seniority]) : pick(jobTitles[["fresher", "junior", "mid"][Math.min(j - 1, 2)]]);
      const descs = pickN(descriptionTemplates[role], 2 + Math.floor(Math.random() * 2));
      experience.push({
        company: companies[(i + j) % companies.length],
        title,
        startDate: `${startYear - (j > 0 ? j : 0)}-${String(Math.floor(Math.random() * 12 + 1)).padStart(2, "0")}`,
        endDate: `${endYear}-${String(Math.floor(Math.random() * 12 + 1)).padStart(2, "0")}`,
        description: descs,
      });
    }

    const education: Education[] = [
      {
        institution: university,
        degree: Math.random() > 0.3 ? "Master of Science" : "Bachelor of Science",
        field: role === "data" ? "Data Science" : role === "design" ? "Human-Computer Interaction" : "Computer Science",
        year: String(2020 - Math.floor(Math.random() * 5)),
      },
    ];
    if (Math.random() > 0.5) {
      const otherUnis = universities.filter((u) => u !== university);
      education.push({
        institution: pick(otherUnis),
        degree: "Bachelor of Science",
        field: "Computer Science",
        year: String(2016 - Math.floor(Math.random() * 3)),
      });
    }

    const certs = certifications[role] || [];
    const selectedCerts = Math.random() > 0.3 ? pickN(certs, Math.min(certs.length, 1 + Math.floor(Math.random() * Math.min(certs.length, 2)))) : [];

    const projects = projectTemplates[role] || [];
    const selectedProjects = Math.random() > 0.2 ? projects : [];

    const numLangs = 1 + Math.floor(Math.random() * 3);
    const selectedLangs = [{ language: "English", proficiency: "Fluent" }, ...pickN(languagesList.filter((l) => l.language !== "English"), numLangs - 1)];

    const achievements = pickN(achievementTemplates[role] || [], Math.min(2, (achievementTemplates[role] || []).length));

    let summary: string;
    const expYears = numExp * 2;
    if (seniority === "fresher") {
      summary = `Recent ${university} graduate with strong foundation in ${selectedSkills.slice(0, 3).join(", ")}. Passionate about building scalable software solutions and eager to contribute to innovative projects.`;
    } else if (seniority === "junior") {
      summary = `${role === "frontend" ? "Frontend" : role === "backend" ? "Backend" : role === "data" ? "Data" : role === "design" ? "UX/UI" : role === "qa" ? "QA" : role === "pm" ? "Product" : "Software"} developer with ${expYears}+ years of experience in ${selectedSkills.slice(0, 3).join(", ")}. Proven track record of delivering high-quality code and continuous learning.`;
    } else if (seniority === "senior" || seniority === "lead") {
      summary = `Experienced ${role === "pm" ? "Product Manager" : role === "design" ? "Product Designer" : role === "data" ? "Data Scientist" : role === "qa" ? "QA Engineer" : role === "devops" ? "DevOps Engineer" : "Software Engineer"} with ${expYears}+ years leading ${role === "pm" ? "cross-functional product teams" : role === "design" ? "design initiatives" : "technical initiatives"}. Expertise in ${selectedSkills.slice(0, 4).join(", ")}.`;
    } else {
      summary = `${role === "pm" ? "Product Manager" : role === "design" ? "Designer" : role === "data" ? "Data Scientist" : role === "qa" ? "QA Engineer" : "Software Engineer"} with ${expYears}+ years of experience. Skilled in ${selectedSkills.slice(0, 4).join(", ")}.`;
    }

    resumes.push({
      fullName,
      email,
      phone: generatePhone(),
      location,
      linkedIn: `https://linkedin.com/in/${firstName.toLowerCase()}-${lastName.toLowerCase()}-${Math.floor(Math.random() * 9999)}`,
      github: `https://github.com/${firstName.toLowerCase()}${lastName.toLowerCase()}`,
      portfolio: `https://${firstName.toLowerCase()}${lastName.toLowerCase()}.dev`,
      professionalSummary: summary,
      skills: selectedSkills,
      experience,
      education,
      certifications: selectedCerts,
      projects: selectedProjects,
      languages: selectedLangs,
      achievements,
      role,
      seniority,
    });
  }

  return resumes;
}
