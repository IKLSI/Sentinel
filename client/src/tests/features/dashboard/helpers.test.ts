import { describe, expect, it } from "vitest";
import {
  arcPath,
  formatDelta,
  activityTimeLabel,
} from "@/features/dashboard/pages/DashboardPage/helpers";
import { pluralKey } from "@/helpers/plural";
import { nextActionLabel } from "@/helpers/nextAction";

const EMPTY_ACTION = {
  target: null,
  version: null,
  ticketId: null,
  ticketReference: null,
};

const t = (key: string, vars?: Record<string, string | number>) =>
  vars ? `${key}:${JSON.stringify(vars)}` : key;

describe("formatDelta", () => {
  it("returns null when there is no history", () => {
    expect(formatDelta(t, null)).toBeNull();
    expect(formatDelta(t, undefined)).toBeNull();
  });

  it("uses the matching key for a rise, a fall and a flat score", () => {
    expect(formatDelta(t, 5)).toBe('dashboard.delta.up:{"value":5}');
    expect(formatDelta(t, -11)).toBe('dashboard.delta.down:{"value":-11}');
    expect(formatDelta(t, 0)).toBe("dashboard.delta.flat");
  });
});

describe("pluralKey", () => {
  it("suffixes the key with the plural form", () => {
    expect(pluralKey("dashboard.hero.critical", 1)).toBe(
      "dashboard.hero.critical_one",
    );
    expect(pluralKey("dashboard.hero.critical", 0)).toBe(
      "dashboard.hero.critical_one",
    );
    expect(pluralKey("dashboard.hero.critical", 2)).toBe(
      "dashboard.hero.critical_other",
    );
  });
});

describe("nextActionLabel", () => {
  it("uses the dedicated key when no target version is known", () => {
    expect(
      nextActionLabel(t, {
        ...EMPTY_ACTION,
        kind: "UpdateDependency",
        target: "next",
      }),
    ).toBe(
      'dashboard.next_action.UpdateDependency_without_version:{"target":"next"}',
    );
  });

  it("passes the ticket reference for an assignment", () => {
    expect(
      nextActionLabel(t, {
        ...EMPTY_ACTION,
        kind: "AssignTicket",
        ticketReference: "TKT-000048",
      }),
    ).toContain('"reference":"TKT-000048"');
  });
});

describe("arcPath", () => {
  it("draws the half circle from left to right", () => {
    const path = arcPath(100, 100, 50, 0, 100);

    expect(path.startsWith("M50,")).toBe(true);
    expect(path.endsWith("A50,50 0 0 1 150,100")).toBe(true);
  });
});

describe("activityTimeLabel", () => {
  const now = new Date(2026, 11, 19, 12, 0);

  it("shows only the time for today's activity", () => {
    expect(
      activityTimeLabel(
        new Date(2026, 11, 19, 9, 12).toISOString(),
        "fr-FR",
        now,
      ),
    ).toBe("09:12");
  });

  it("shows the short date for older activity", () => {
    expect(
      activityTimeLabel(
        new Date(2026, 11, 16, 18, 7).toISOString(),
        "fr-FR",
        now,
      ),
    ).toBe("16 déc.");
  });
});
