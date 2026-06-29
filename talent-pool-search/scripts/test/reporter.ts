import fs from "fs";
import { logger } from "./logger";
import type { UploadResult } from "./uploader";

export interface Report {
  generatedAt: string;
  summary: {
    total: number;
    successful: number;
    failed: number;
    averageDurationMs: number;
    totalDurationMs: number;
  };
  results: UploadResult[];
}

export function generateReport(
  results: UploadResult[],
  totalDurationMs: number
): Report {
  const total = results.length;
  const successful = results.filter((r) => r.success).length;
  const failed = results.filter((r) => !r.success).length;
  const averageDurationMs = total > 0 ? Math.round(totalDurationMs / total) : 0;

  return {
    generatedAt: new Date().toISOString(),
    summary: {
      total,
      successful,
      failed,
      averageDurationMs,
      totalDurationMs,
    },
    results,
  };
}

export function exportToCSV(report: Report, filePath: string): void {
  const header = "filename,success,statusCode,durationMs,retryCount,timestamp,error";
  const rows = report.results.map((r) => {
    const err = r.error ? `"${r.error.replace(/"/g, '""')}"` : "";
    return `${r.filename},${r.success},${r.statusCode ?? ""},${r.durationMs},${r.retryCount},"${r.timestamp}",${err}`;
  });

  const csv = [header, ...rows].join("\n");
  fs.writeFileSync(filePath, csv, "utf-8");
  logger.info("CSV report saved", { filePath });
}

export function exportToJSON(report: Report, filePath: string): void {
  fs.writeFileSync(filePath, JSON.stringify(report, null, 2), "utf-8");
  logger.info("JSON report saved", { filePath });
}

export function printSummary(report: Report): void {
  const { summary } = report;
  console.log("\n═══════════════════════════════");
  console.log("     UPLOAD SUMMARY");
  console.log("═══════════════════════════════");
  console.log(`  ${summary.total} Total`);
  console.log(`  ${summary.successful} Successful`);
  console.log(`  ${summary.failed} Failed`);
  console.log(`  Average Upload Time: ${(summary.averageDurationMs / 1000).toFixed(1)}s`);
  console.log(`  Total Duration: ${(summary.totalDurationMs / 1000).toFixed(1)}s`);
  console.log("═══════════════════════════════\n");
}
