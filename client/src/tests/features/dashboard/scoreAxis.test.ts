import { describe, expect, it } from "vitest";
import {
  latestScanAt,
  scoreAxis,
} from "@/features/dashboard/pages/DashboardPage/helpers";

describe("scoreAxis", () => {
  it("rounds the domain to tens and lists one tick per ten", () => {
    expect(scoreAxis([47, 63])).toEqual({
      domain: [40, 70],
      ticks: [40, 50, 60, 70],
    });
  });

  it("stays within 0 and 100", () => {
    expect(scoreAxis([2, 98])).toEqual({
      domain: [0, 100],
      ticks: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100],
    });
  });

  it("falls back to the full range without scores", () => {
    expect(scoreAxis([])).toEqual({ domain: [0, 100], ticks: [] });
  });
});

describe("latestScanAt", () => {
  it("returns the most recent scan date", () => {
    expect(
      latestScanAt([
        { lastScanAt: "2026-12-14T10:00:00Z" },
        { lastScanAt: null },
        { lastScanAt: "2026-12-16T13:46:00Z" },
      ]),
    ).toBe("2026-12-16T13:46:00Z");
  });

  it("returns undefined when no project was scanned", () => {
    expect(latestScanAt([{ lastScanAt: null }])).toBeUndefined();
  });
});
