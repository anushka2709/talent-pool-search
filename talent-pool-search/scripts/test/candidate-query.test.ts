import { describe, it, expect } from "vitest";
import { buildCandidateQuery } from "../../src/utils/candidate-query";

describe("buildCandidateQuery", () => {
  it("builds a basic query with page and pageSize", () => {
    const qs = buildCandidateQuery({
      filters: {},
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).toContain("page=1");
    expect(qs).toContain("pageSize=10");
    expect(qs).toContain("sortBy=upload_date");
    expect(qs).toContain("sortOrder=desc");
  });

  it("omits NaN values from filters", () => {
    const qs = buildCandidateQuery({
      filters: { skill: "React", minExperience: NaN },
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).toContain("skill=React");
    expect(qs).not.toContain("minExperience");
  });

  it("omits undefined and null filter values", () => {
    const qs = buildCandidateQuery({
      filters: {
        skill: "React",
        minExperience: undefined,
        location: null as unknown as undefined,
      },
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).toContain("skill=React");
    expect(qs).not.toContain("minExperience");
    expect(qs).not.toContain("location");
  });

  it("omits empty string filter values", () => {
    const qs = buildCandidateQuery({
      filters: { skill: "", search: "engineer" },
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).not.toContain("skill");
    expect(qs).toContain("search=engineer");
  });

  it("includes valid numeric filters", () => {
    const qs = buildCandidateQuery({
      filters: { minExperience: 3, maxExperience: 10 },
      page: 1,
      pageSize: 10,
      sortBy: "years_of_experience",
      sortOrder: "asc",
    });
    expect(qs).toContain("minExperience=3");
    expect(qs).toContain("maxExperience=10");
  });

  it("omits Infinity filter values", () => {
    const qs = buildCandidateQuery({
      filters: { minExperience: Infinity },
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).not.toContain("minExperience");
  });

  it("handles invalid page by still including it", () => {
    const qs = buildCandidateQuery({
      filters: {},
      page: -1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "desc",
    });
    expect(qs).not.toContain("page=-1");
  });

  it("only allows asc/desc sortOrder", () => {
    const qs = buildCandidateQuery({
      filters: {},
      page: 1,
      pageSize: 10,
      sortBy: "upload_date",
      sortOrder: "invalid" as "asc",
    });
    expect(qs).not.toContain("sortOrder");
  });
});
