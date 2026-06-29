import { describe, it, expect } from "vitest";
import {
  safeParseNumber,
  safeParseInteger,
  safeParsePositiveInteger,
  safeParseNonNegativeNumber,
} from "../../src/utils/safe-parse";

describe("safeParseNumber", () => {
  it("returns null for null", () => {
    expect(safeParseNumber(null)).toBeNull();
  });

  it("returns null for undefined", () => {
    expect(safeParseNumber(undefined)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(safeParseNumber("")).toBeNull();
  });

  it("returns null for whitespace", () => {
    expect(safeParseNumber("  ")).toBeNull();
  });

  it("returns null for NaN", () => {
    expect(safeParseNumber(NaN)).toBeNull();
  });

  it("returns null for Infinity", () => {
    expect(safeParseNumber(Infinity)).toBeNull();
  });

  it("returns null for -Infinity", () => {
    expect(safeParseNumber(-Infinity)).toBeNull();
  });

  it("returns null for hexadecimal strings", () => {
    expect(safeParseNumber("0x1A")).toBeNull();
    expect(safeParseNumber("-0xFF")).toBeNull();
  });

  it("parses valid number strings", () => {
    expect(safeParseNumber("42")).toBe(42);
    expect(safeParseNumber("3.14")).toBe(3.14);
    expect(safeParseNumber("0")).toBe(0);
  });

  it("parses valid numbers", () => {
    expect(safeParseNumber(42)).toBe(42);
    expect(safeParseNumber(3.14)).toBe(3.14);
    expect(safeParseNumber(0)).toBe(0);
  });

  it("trims whitespace", () => {
    expect(safeParseNumber("  5  ")).toBe(5);
  });

  it("returns null for non-numeric strings", () => {
    expect(safeParseNumber("abc")).toBeNull();
    expect(safeParseNumber("12abc")).toBeNull();
  });

  it("returns null for lone minus/plus", () => {
    expect(safeParseNumber("-")).toBeNull();
    expect(safeParseNumber("+")).toBeNull();
  });
});

describe("safeParseInteger", () => {
  it("returns null for floats", () => {
    expect(safeParseInteger(3.14)).toBeNull();
    expect(safeParseInteger("3.14")).toBeNull();
  });

  it("parses valid integers", () => {
    expect(safeParseInteger(42)).toBe(42);
    expect(safeParseInteger("42")).toBe(42);
    expect(safeParseInteger(0)).toBe(0);
  });

  it("returns null for non-finite values", () => {
    expect(safeParseInteger(NaN)).toBeNull();
    expect(safeParseInteger(Infinity)).toBeNull();
  });
});

describe("safeParsePositiveInteger", () => {
  it("returns null for zero", () => {
    expect(safeParsePositiveInteger(0)).toBeNull();
    expect(safeParsePositiveInteger("0")).toBeNull();
  });

  it("returns null for negative", () => {
    expect(safeParsePositiveInteger(-1)).toBeNull();
    expect(safeParsePositiveInteger("-5")).toBeNull();
  });

  it("parses valid positive integers", () => {
    expect(safeParsePositiveInteger(1)).toBe(1);
    expect(safeParsePositiveInteger("10")).toBe(10);
    expect(safeParsePositiveInteger(100)).toBe(100);
  });
});

describe("safeParseNonNegativeNumber", () => {
  it("returns null for negative", () => {
    expect(safeParseNonNegativeNumber(-1)).toBeNull();
    expect(safeParseNonNegativeNumber("-5.5")).toBeNull();
  });

  it("accepts zero", () => {
    expect(safeParseNonNegativeNumber(0)).toBe(0);
  });

  it("accepts positive values", () => {
    expect(safeParseNonNegativeNumber(3)).toBe(3);
    expect(safeParseNonNegativeNumber("2.5")).toBe(2.5);
  });
});
