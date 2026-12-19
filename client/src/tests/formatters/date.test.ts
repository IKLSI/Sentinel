import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Language } from "@/enums";
import {
  formatElapsedParts,
  formatLongDate,
  formatRelativeToNow,
  formatShortDate,
  formatShortDay,
} from "@/formatters/date";

const NOW = new Date("2026-10-20T12:00:00Z");

describe("formatRelativeToNow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("formate une date passée avec une majuscule initiale", () => {
    expect(formatRelativeToNow("2026-10-17T12:00:00Z", Language.Fr)).toBe(
      "Il y a 3 jours",
    );
  });

  it("utilise la langue demandée", () => {
    expect(formatRelativeToNow("2026-10-20T10:00:00Z", Language.En)).toBe(
      "2 hours ago",
    );
  });
});

describe("formatElapsedParts", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sépare la valeur et l'unité de la durée écoulée", () => {
    expect(formatElapsedParts("2026-10-20T11:55:00Z", Language.Fr)).toEqual({
      value: "5",
      unit: "minutes",
    });
  });

  it("choisit la plus grande unité pertinente", () => {
    expect(formatElapsedParts("2026-08-20T12:00:00Z", Language.En)).toEqual({
      value: "2",
      unit: "months",
    });
  });
});

describe("formatShortDay", () => {
  it("garde le jour d'une date sans heure quel que soit le fuseau", () => {
    expect(formatShortDay("2026-03-05", Language.En)).toBe("Mar 5");
  });
});

describe("formatShortDate / formatLongDate", () => {
  it("formate la date en UTC avec l'année", () => {
    expect(formatShortDate("2026-03-05T23:30:00Z", Language.En)).toBe(
      "Mar 5, 2026",
    );
    expect(formatLongDate("2026-03-05", Language.En)).toBe("March 5, 2026");
  });
});
