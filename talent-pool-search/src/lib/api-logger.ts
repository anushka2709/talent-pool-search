export function logAPI(
  method: string,
  path: string,
  params: Record<string, string | undefined>,
  meta?: Record<string, unknown>
): void {
  const sanitized = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined)
  );
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      level: "info",
      method,
      path,
      params: sanitized,
      ...meta,
    })
  );
}

export function logError(
  method: string,
  path: string,
  error: unknown,
  meta?: Record<string, unknown>
): void {
  console.error(
    JSON.stringify({
      ts: new Date().toISOString(),
      level: "error",
      method,
      path,
      error: error instanceof Error ? error.message : String(error),
      ...meta,
    })
  );
}
