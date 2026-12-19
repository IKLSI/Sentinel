import { describe, expect, it } from "vitest";
import { formatPercent } from "@/formatters/number";

describe("formatPercent", () => {
  it("rounds a ratio to a whole percentage", () => {
    expect(formatPercent(0.4567)).toBe("46 %");
    expect(formatPercent(0)).toBe("0 %");
  });

  it("shows a non-zero ratio below one percent as such", () => {
    expect(formatPercent(0.001)).toBe("< 1 %");
  });
});
