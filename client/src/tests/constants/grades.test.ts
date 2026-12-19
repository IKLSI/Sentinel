import { describe, expect, it } from "vitest";
import { NO_GRADE_TONE, gradeToneOf, isHealthGrade } from "@/constants/grades";

describe("gradeToneOf", () => {
  it("maps a known grade whatever its case", () => {
    expect(gradeToneOf("a").color).toBe("var(--green)");
    expect(gradeToneOf("F").color).toBe("var(--red)");
  });

  it("falls back to the neutral tone by default", () => {
    expect(gradeToneOf(null)).toBe(NO_GRADE_TONE);
    expect(gradeToneOf("Z")).toBe(NO_GRADE_TONE);
  });

  it("uses the given fallback for an unknown grade", () => {
    expect(gradeToneOf(undefined, null)).toBeNull();
    expect(gradeToneOf("N/A", { color: "var(--accent)" }).color).toBe(
      "var(--accent)",
    );
  });
});

describe("isHealthGrade", () => {
  it("accepts only the uppercase grades", () => {
    expect(isHealthGrade("B")).toBe(true);
    expect(isHealthGrade("b")).toBe(false);
    expect(isHealthGrade("NONE")).toBe(false);
  });
});
