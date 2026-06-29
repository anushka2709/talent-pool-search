import { NextResponse } from "next/server";

interface ValidationErrorDetail {
  code: string;
  field: string;
  message: string;
}

interface ErrorResponse {
  success: false;
  error: ValidationErrorDetail;
}

export function validationError(field: string, message: string): NextResponse<ErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INVALID_QUERY_PARAMETER",
        field,
        message,
      },
    },
    { status: 422 }
  );
}

export function badRequest(message: string): NextResponse {
  return NextResponse.json(
    { success: false, error: { code: "BAD_REQUEST", field: "request", message } },
    { status: 400 }
  );
}

export function notFound(message: string = "Resource not found"): NextResponse {
  return NextResponse.json(
    { success: false, error: { code: "NOT_FOUND", field: "resource", message } },
    { status: 404 }
  );
}

export function serverError(error: unknown): NextResponse {
  console.error("[API Error]", error);
  return NextResponse.json(
    { success: false, error: { code: "INTERNAL_SERVER_ERROR", field: "server", message: "An unexpected error occurred" } },
    { status: 500 }
  );
}
