import { NextRequest, NextResponse } from "next/server";
import { processResumeUpload } from "@/services/upload-service";

function getMimeTypeFromExtension(filename: string): string | null {
  const ext = filename.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "application/pdf";
  if (ext === "docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === "doc") return "application/msword";
  return null;
}

const SUPPORTED_EXTENSIONS = ["pdf", "docx", "doc"];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const uploaded = formData.get("file");

    if (!(uploaded instanceof File)) {
      return NextResponse.json({ success: false, error: "No file uploaded" }, { status: 422 });
    }

    if (uploaded.size === 0) {
      return NextResponse.json({ success: false, error: "Uploaded file is empty" }, { status: 422 });
    }

    const ext = uploaded.name.split(".").pop()?.toLowerCase();
    if (!ext || !SUPPORTED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { success: false, error: "Only PDF and DOC files are supported" },
        { status: 422 }
      );
    }

    const MAX_SIZE = (parseInt(process.env.MAX_FILE_SIZE_MB || "10", 10)) * 1024 * 1024;
    if (uploaded.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: `File exceeds ${process.env.MAX_FILE_SIZE_MB || "10"}MB limit` },
        { status: 422 }
      );
    }

    const mimeType = uploaded.type || getMimeTypeFromExtension(uploaded.name) || "application/octet-stream";

    const buffer = Buffer.from(await uploaded.arrayBuffer());
    const result = await processResumeUpload(buffer, uploaded.name, mimeType);

    if (result.success) {
      return NextResponse.json(result);
    } else {
      return NextResponse.json(result, { status: 422 });
    }
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error during upload" },
      { status: 500 }
    );
  }
}
