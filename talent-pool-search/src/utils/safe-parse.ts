export function safeParseNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return value;
  }
  const str = String(value).trim();
  if (str === "" || str === "-" || str === "+") return null;
  if (/^-?0x/i.test(str)) return null;
  const num = Number(str);
  if (!Number.isFinite(num)) return null;
  return num;
}

export function safeParseInteger(value: unknown): number | null {
  const num = safeParseNumber(value);
  if (num === null) return null;
  if (!Number.isInteger(num)) return null;
  return num;
}

export function safeParsePositiveInteger(value: unknown): number | null {
  const num = safeParseInteger(value);
  if (num === null) return null;
  if (num < 1) return null;
  return num;
}

export function safeParseNonNegativeNumber(value: unknown): number | null {
  const num = safeParseNumber(value);
  if (num === null) return null;
  if (num < 0) return null;
  return num;
}
