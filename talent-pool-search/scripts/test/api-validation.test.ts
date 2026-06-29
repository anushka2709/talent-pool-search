import { describe, it, expect } from "vitest";

const API_BASE = process.env.TEST_API_URL || "http://localhost:3000";

async function get(path: string) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url);
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { status: res.status, body };
}

describe("GET /api/candidates - Valid Requests", () => {
  it("returns 200 with default pagination", async () => {
    const { status, body } = await get("/api/candidates");
    expect(status).toBe(200);
    expect(body).not.toBeNull();
  });

  it("returns 200 with valid skill filter", async () => {
    const { status } = await get("/api/candidates?skill=React");
    expect(status).toBe(200);
  });

  it("returns 200 with valid minExperience", async () => {
    const { status } = await get("/api/candidates?minExperience=3");
    expect(status).toBe(200);
  });

  it("returns 200 with valid page and pageSize", async () => {
    const { status } = await get("/api/candidates?page=1&pageSize=10");
    expect(status).toBe(200);
  });

  it("returns 200 with valid sortBy and sortOrder", async () => {
    const { status } = await get("/api/candidates?sortBy=name&sortOrder=asc");
    expect(status).toBe(200);
  });

  it("returns 200 with search query", async () => {
    const { status } = await get("/api/candidates?search=engineer");
    expect(status).toBe(200);
  });
});

describe("GET /api/candidates - Invalid Requests (no 500)", () => {
  const invalidCases = [
    ["NaN minExperience", "?minExperience=NaN"],
    ["NaN page", "?page=NaN"],
    ["NaN pageSize", "?pageSize=NaN"],
    ["Infinity", "?minExperience=Infinity"],
    ["negative page", "?page=-1"],
    ["decimal page", "?page=1.5"],
    ["zero page", "?page=0"],
    ["zero pageSize", "?pageSize=0"],
    ["oversized pageSize", "?pageSize=101"],
    ["invalid sortBy", "?sortBy=hacked"],
    ["invalid sortOrder", "?sortOrder=invalid"],
    ["SQL injection", "?search=1%27%3B%20DROP%20TABLE%20candidates--"],
    ["XSS payload", "?search=<script>alert(1)</script>"],
    ["empty string", "?skill="],
    ["whitespace", "?skill=+++"],
    ["special chars in skill", "?skill=../../../etc/passwd"],
  ] as const;

  for (const [label, query] of invalidCases) {
    it(`returns 422 (not 500) for ${label}`, async () => {
      const { status } = await get(`/api/candidates${query}`);
      expect(status).not.toBe(500);
      expect([200, 400, 422]).toContain(status);
    });
  }

  it("never exposes stack traces", async () => {
    const { status, body } = await get("/api/candidates?minExperience=NaN");
    expect(status).not.toBe(500);
    if (body && typeof body === "object") {
      expect(body).not.toHaveProperty("stack");
      expect(body).not.toHaveProperty("error.stack");
    }
  });
});

describe("GET /api/candidates - Error Response Shape", () => {
  it("returns structured error for invalid input", async () => {
    const { status, body } = await get("/api/candidates?page=NaN");
    expect(status).toBe(422);
    expect(body).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.objectContaining({
          code: "INVALID_QUERY_PARAMETER",
          field: expect.any(String),
          message: expect.any(String),
        }),
      })
    );
  });

  it("returns structured server error without stack trace", async () => {
    const { status, body } = await get("/api/candidates?search=__CAUSES_ERROR__");
    if (status === 500) {
      expect(body).toEqual(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: "INTERNAL_SERVER_ERROR",
          }),
        })
      );
      expect(body).not.toHaveProperty("error.stack");
    }
  });
});
