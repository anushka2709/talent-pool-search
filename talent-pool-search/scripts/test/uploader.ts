import fs from "fs";
import path from "path";
import { logger } from "./logger";
import type { TestConfig } from "./config";

export interface UploadResult {
  filename: string;
  success: boolean;
  statusCode: number | null;
  responseBody: string | null;
  durationMs: number;
  retryCount: number;
  timestamp: string;
  error?: string;
}

interface UploadStats {
  total: number;
  successful: number;
  failed: number;
  totalDurationMs: number;
  results: UploadResult[];
}

export async function uploadSingle(
  config: TestConfig,
  filePath: string,
  filename: string,
  maxRetries: number,
  attempt: number = 0
): Promise<UploadResult> {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  const url = `${config.apiUrl}${config.uploadEndpoint}`;

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: "application/pdf" });
    const formData = new FormData();
    formData.append("file", blob, filename);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.uploadTimeoutMs);

    logger.debug("Upload started", { filename, url, attempt });

    const response = await fetch(url, {
      method: "POST",
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const durationMs = Date.now() - startTime;
    let responseBody: string | null = null;
    try {
      responseBody = await response.text();
    } catch {
      responseBody = null;
    }

    if (response.ok) {
      logger.info("Upload successful", { filename, statusCode: response.status, durationMs });
      return {
        filename,
        success: true,
        statusCode: response.status,
        responseBody,
        durationMs,
        retryCount: attempt,
        timestamp,
      };
    }

    if (response.status === 429 && attempt < maxRetries) {
      const retryAfter = response.headers.get("retry-after");
      const waitMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : Math.min(1000 * (attempt + 1), 10000);
      logger.warn("Rate limited, retrying", { filename, attempt, waitMs });
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      return uploadSingle(config, filePath, filename, maxRetries, attempt + 1);
    }

    if (response.status >= 500 && attempt < maxRetries) {
      const waitMs = Math.min(1000 * (attempt + 1), 5000);
      logger.warn("Server error, retrying", { filename, statusCode: response.status, attempt, waitMs });
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      return uploadSingle(config, filePath, filename, maxRetries, attempt + 1);
    }

    logger.error("Upload failed", { filename, statusCode: response.status, body: responseBody, attempt });
    return {
      filename,
      success: false,
      statusCode: response.status,
      responseBody,
      durationMs,
      retryCount: attempt,
      timestamp,
      error: `HTTP ${response.status}: ${responseBody?.slice(0, 200) || "No response body"}`,
    };
  } catch (err) {
    const durationMs = Date.now() - startTime;
    const message = err instanceof Error ? err.message : String(err);

    if ((message.includes("abort") || message.includes("timeout")) && attempt < maxRetries) {
      const waitMs = Math.min(1000 * (attempt + 1), 5000);
      logger.warn("Request timeout, retrying", { filename, attempt, waitMs });
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      return uploadSingle(config, filePath, filename, maxRetries, attempt + 1);
    }

    logger.error("Upload exception", { filename, error: message, attempt });
    return {
      filename,
      success: false,
      statusCode: null,
      responseBody: null,
      durationMs,
      retryCount: attempt,
      timestamp,
      error: message,
    };
  }
}

export async function uploadAll(
  config: TestConfig
): Promise<UploadStats> {
  const resumeDir = config.resumeDir;
  const files = fs.readdirSync(resumeDir)
    .filter((f) => f.endsWith(".pdf"))
    .sort();

  if (files.length === 0) {
    logger.error("No PDF files found in resumes directory", { dir: resumeDir });
    return { total: 0, successful: 0, failed: 0, totalDurationMs: 0, results: [] };
  }

  logger.info(`Found ${files.length} resume(s) to upload`, { dir: resumeDir });

  const results: UploadResult[] = [];
  const concurrency = config.concurrentUploads;
  const maxRetries = config.maxRetries;

  const startTime = Date.now();

  for (let i = 0; i < files.length; i += concurrency) {
    const batch = files.slice(i, i + concurrency);
    logger.debug(`Processing batch ${Math.floor(i / concurrency) + 1}`, {
      batchSize: batch.length,
      remaining: files.length - i,
    });

    const batchResults = await Promise.all(
      batch.map((filename) => {
        const filePath = path.join(resumeDir, filename);
        if (!fs.existsSync(filePath)) {
          logger.error("File not found", { filename });
          return {
            filename,
            success: false,
            statusCode: null,
            responseBody: null,
            durationMs: 0,
            retryCount: 0,
            timestamp: new Date().toISOString(),
            error: "File not found",
          } as UploadResult;
        }
        return uploadSingle(config, filePath, filename, maxRetries, 0);
      })
    );

    results.push(...batchResults);

    const completed = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;
    logger.info(
      `Progress: ${completed + failed}/${files.length} (${completed} ok, ${failed} failed)`
    );
  }

  const totalDurationMs = Date.now() - startTime;
  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;

  logger.info("Upload complete", {
    total: files.length,
    successful,
    failed,
    totalDurationMs,
    avgTimeMs: files.length > 0 ? Math.round(totalDurationMs / files.length) : 0,
  });

  return { total: files.length, successful, failed, totalDurationMs, results };
}
