import { NextRequest, NextResponse } from "next/server";
import { getCandidates, bulkDeleteCandidates } from "@/services/candidate-service";
import { validateCandidateQuery } from "@/utils/query-validation";
import { validationError, badRequest, serverError } from "@/utils/api-errors";
import { logAPI, logError } from "@/lib/api-logger";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const rawParams: Record<string, string | undefined> = {};
  for (const [key] of searchParams.entries()) {
    rawParams[key] = searchParams.get(key) ?? undefined;
  }

  logAPI("GET", "/api/candidates", rawParams);

  const { value: params, errors } = validateCandidateQuery(rawParams);

  if (errors.length > 0) {
    const first = errors[0];
    logError("GET", "/api/candidates", `Validation failed: ${first.field} - ${first.message}`, { params: rawParams });
    return validationError(first.field, first.message);
  }

  try {
    const result = await getCandidates(
      {
        skill: params.skill,
        minExperience: params.minExperience,
        maxExperience: params.maxExperience,
        location: params.location,
        search: params.search,
      },
      params.page,
      params.pageSize,
      params.sortBy,
      params.sortOrder
    );

    return NextResponse.json(result);
  } catch (error) {
    logError("GET", "/api/candidates", error);
    return serverError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || !Array.isArray(body.ids) || body.ids.length === 0) {
      return badRequest("No ids provided");
    }
    await bulkDeleteCandidates(body.ids);
    return NextResponse.json({ success: true });
  } catch (error) {
    logError("DELETE", "/api/candidates", error);
    return serverError(error);
  }
}
