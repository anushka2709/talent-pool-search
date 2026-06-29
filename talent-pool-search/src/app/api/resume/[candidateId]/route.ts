import { NextRequest, NextResponse } from "next/server";
import { getCandidateById } from "@/services/candidate-service";
import { generateSignedResumeUrl } from "@/lib/s3";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  try {
    const { candidateId } = await params;

    const candidate = await getCandidateById(candidateId);

    if (!candidate) {
      return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
    }

    if (!candidate.s3_key) {
      return NextResponse.json(
        { error: "No resume file associated with this candidate" },
        { status: 404 }
      );
    }

    const signedUrl = await generateSignedResumeUrl(candidate.s3_key);

    return NextResponse.redirect(signedUrl, { status: 307 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to retrieve resume";
    console.error("[resume-api]", message);

    if (message.includes("S3_BUCKET_NAME is not configured")) {
      return NextResponse.json(
        { error: "Resume storage is not configured" },
        { status: 500 }
      );
    }

    if (message.includes("not found in storage")) {
      return NextResponse.json(
        { error: "Resume file has been deleted from storage" },
        { status: 410 }
      );
    }

    if (message.includes("Access denied")) {
      return NextResponse.json(
        { error: "Access denied to resume file" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      { error: "Failed to retrieve resume" },
      { status: 500 }
    );
  }
}
