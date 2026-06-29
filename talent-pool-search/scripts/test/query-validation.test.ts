import { describe, it, expect } from "vitest";
import { validateCandidateQuery } from "../../src/utils/query-validation";

describe("validateCandidateQuery", () => {
  it("returns default values for empty input", () => {
    const { value, errors } = validateCandidateQuery({});
    expect(errors).toHaveLength(0);
    expect(value.page).toBe(1);
    expect(value.pageSize).toBe(10);
    expect(value.sortBy).toBe("upload_date");
    expect(value.sortOrder).toBe("desc");
    expect(value.minExperience).toBeUndefined();
    expect(value.maxExperience).toBeUndefined();
  });

  it("accepts valid minExperience", () => {
    const { value, errors } = validateCandidateQuery({ minExperience: "3" });
    expect(errors).toHaveLength(0);
    expect(value.minExperience).toBe(3);
  });

  it("accepts zero minExperience", () => {
    const { value, errors } = validateCandidateQuery({ minExperience: "0" });
    expect(errors).toHaveLength(0);
    expect(value.minExperience).toBe(0);
  });

  it("rejects NaN minExperience", () => {
    const { errors } = validateCandidateQuery({ minExperience: "NaN" });
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].field).toBe("minExperience");
  });

  it("rejects negative minExperience", () => {
    const { errors } = validateCandidateQuery({ minExperience: "-5" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects Infinity", () => {
    const { errors } = validateCandidateQuery({ minExperience: "Infinity" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects empty string minExperience", () => {
    const { value, errors } = validateCandidateQuery({ minExperience: "" });
    expect(errors).toHaveLength(0);
    expect(value.minExperience).toBeUndefined();
  });

  it("accepts valid page", () => {
    const { value, errors } = validateCandidateQuery({ page: "2" });
    expect(errors).toHaveLength(0);
    expect(value.page).toBe(2);
  });

  it("rejects page 0", () => {
    const { errors } = validateCandidateQuery({ page: "0" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects decimal page", () => {
    const { errors } = validateCandidateQuery({ page: "1.5" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects negative page", () => {
    const { errors } = validateCandidateQuery({ page: "-1" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("clamps pageSize to max", () => {
    const { value } = validateCandidateQuery({ pageSize: "200" });
    expect(value.pageSize).toBe(100);
  });

  it("accepts valid sortBy", () => {
    const { value } = validateCandidateQuery({ sortBy: "name" });
    expect(value.sortBy).toBe("name");
    const value2 = validateCandidateQuery({ sortBy: "years_of_experience" });
    expect(value2.value.sortBy).toBe("years_of_experience");
  });

  it("falls back to default for invalid sortBy", () => {
    const { value } = validateCandidateQuery({ sortBy: "invalid" });
    expect(value.sortBy).toBe("upload_date");
  });

  it("falls back for invalid sortOrder", () => {
    const { value } = validateCandidateQuery({ sortOrder: "invalid" });
    expect(value.sortOrder).toBe("desc");
  });

  it("trims skill values", () => {
    const { value } = validateCandidateQuery({ skill: "  React  " });
    expect(value.skill).toBe("React");
  });

  it("rejects whitespace-only strings", () => {
    const { value } = validateCandidateQuery({ skill: "   " });
    expect(value.skill).toBeUndefined();
  });

  it("rejects hexadecimal values", () => {
    const { errors } = validateCandidateQuery({ minExperience: "0x1A" });
    expect(errors.length).toBeGreaterThan(0);
  });

  it("rejects scientific notation", () => {
    const { errors } = validateCandidateQuery({ minExperience: "1e5" });
    expect(errors.length).toBeGreaterThan(0);
  });
});
