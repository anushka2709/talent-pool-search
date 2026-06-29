import path from "path";
import fs from "fs";

export interface TestConfig {
  apiUrl: string;
  uploadEndpoint: string;
  uploadTimeoutMs: number;
  maxRetries: number;
  concurrentUploads: number;
  resumeDir: string;
  reportDir: string;
  numResumes: number;
}

function loadEnv(key: string, fallback: string): string {
  return process.env[key] || fallback;
}

export function getConfig(): TestConfig {
  const projectRoot = path.resolve(import.meta.dirname, "../..");

  const resumeDir = path.resolve(projectRoot, "test-data/resumes");
  const reportDir = path.resolve(projectRoot, "test-data/reports");

  for (const dir of [resumeDir, reportDir]) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  return {
    apiUrl: loadEnv("TEST_API_URL", "http://localhost:3000"),
    uploadEndpoint: loadEnv("TEST_UPLOAD_ENDPOINT", "/api/upload"),
    uploadTimeoutMs: Number(loadEnv("TEST_UPLOAD_TIMEOUT_MS", "30000")),
    maxRetries: Number(loadEnv("TEST_MAX_RETRIES", "3")),
    concurrentUploads: Number(loadEnv("TEST_CONCURRENT_UPLOADS", "3")),
    resumeDir,
    reportDir,
    numResumes: Number(loadEnv("TEST_NUM_RESUMES", "30")),
  };
}
