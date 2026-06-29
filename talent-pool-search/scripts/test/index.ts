import { getConfig } from "./config";
import { logger } from "./logger";
import { generateResumes } from "./data";
import { generateResumePDF } from "./pdf-generator";
import { uploadAll } from "./uploader";
import { generateReport, exportToCSV, exportToJSON, printSummary } from "./reporter";
import fs from "fs";
import path from "path";

async function generate(): Promise<void> {
  const config = getConfig();

  logger.info("Generating fake resumes", { count: config.numResumes });
  const resumes = generateResumes(config.numResumes);

  const resumeDir = config.resumeDir;
  if (!fs.existsSync(resumeDir)) {
    fs.mkdirSync(resumeDir, { recursive: true });
  }

  for (let i = 0; i < resumes.length; i++) {
    const resume = resumes[i];
    const filename = `${resume.fullName.replace(/\s+/g, "_")}_Resume.pdf`;
    const filePath = path.join(resumeDir, filename);

    const pdfBuffer = await generateResumePDF(resume, i);
    fs.writeFileSync(filePath, pdfBuffer);

    const fileSizeKb = Math.round(pdfBuffer.length / 1024);
    logger.info(`Generated: ${filename} (${resume.role}, ${resume.seniority}, ${fileSizeKb}KB)`);

    // Brief pause to vary timestamps
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  logger.info(`Generated ${resumes.length} resumes`, { dir: resumeDir });
}

async function upload(): Promise<void> {
  const config = getConfig();

  logger.info("Starting resume upload", {
    endpoint: `${config.apiUrl}${config.uploadEndpoint}`,
    concurrency: config.concurrentUploads,
    maxRetries: config.maxRetries,
  });

  const uploadStats = await uploadAll(config);
  const report = generateReport(uploadStats.results, uploadStats.totalDurationMs);

  // Save reports
  const csvPath = path.join(config.reportDir, "upload-report.csv");
  const jsonPath = path.join(config.reportDir, "upload-report.json");
  exportToCSV(report, csvPath);
  exportToJSON(report, jsonPath);

  printSummary(report);
}

async function uploadSingle(filename: string): Promise<void> {
  const config = getConfig();
  const filePath = path.join(config.resumeDir, filename);

  if (!fs.existsSync(filePath)) {
    logger.error("File not found", { filename, filePath });
    process.exit(1);
  }

  logger.info("Uploading single file", { filename });

  const { uploadSingle: uploadOne } = await import("./uploader");
  const result = await uploadOne(config, filePath, filename, config.maxRetries, 0);

  if (result.success) {
    console.log(`\n✓ ${filename} uploaded successfully (${result.durationMs}ms)`);
  } else {
    console.log(`\n✗ ${filename} failed: ${result.error}`);
    process.exitCode = 1;
  }
}

const command = process.argv[2];

switch (command) {
  case "generate":
    generate().catch((err) => {
      logger.error("Generation failed", { error: String(err) });
      process.exit(1);
    });
    break;

  case "upload":
    upload().catch((err) => {
      logger.error("Upload failed", { error: String(err) });
      process.exit(1);
    });
    break;

  case "upload-single":
    if (!process.argv[3]) {
      console.error("Usage: tsx scripts/test/index.ts upload-single <filename>");
      process.exit(1);
    }
    uploadSingle(process.argv[3]).catch((err) => {
      logger.error("Upload single failed", { error: String(err) });
      process.exit(1);
    });
    break;

  case "upload-all":
    upload().catch((err) => {
      logger.error("Upload all failed", { error: String(err) });
      process.exit(1);
    });
    break;

  default:
    console.log(`
Usage:
  npm run generate-resumes    Generate fake resume PDFs
  npm run upload-resumes      Upload all generated resumes
  npm run upload-single       Upload a single resume (provide filename)
  npm run upload-all          Generate & upload all resumes

Examples:
  npm run generate-resumes
  npm run upload-resumes
  npm run upload-single -- resume1.pdf
  npm run upload-all
`);
    break;
}
