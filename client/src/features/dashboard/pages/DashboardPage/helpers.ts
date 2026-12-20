import type { Translate } from "@/contexts/I18nContext";
import type { ActivityItem } from "@/domains/dashboard/types";
import {
  SCORE_AXIS_PADDING,
  SCORE_DELTA_NEUTRAL,
  SCORE_MAX,
  SCORE_MIN,
  SCORE_TICK_STEP,
} from "@/features/dashboard/pages/DashboardPage/constants";
import { formatShortDay, formatTime } from "@/formatters/date";

export const scoreAxis = (scores: number[]) => {
  if (scores.length === 0)
    return { domain: [SCORE_MIN, SCORE_MAX] as [number, number], ticks: [] };
  const min = Math.max(
    SCORE_MIN,
    Math.floor((Math.min(...scores) - SCORE_AXIS_PADDING) / SCORE_TICK_STEP) *
      SCORE_TICK_STEP,
  );
  const max = Math.min(
    SCORE_MAX,
    Math.ceil((Math.max(...scores) + SCORE_AXIS_PADDING) / SCORE_TICK_STEP) *
      SCORE_TICK_STEP,
  );
  const ticks = Array.from(
    { length: (max - min) / SCORE_TICK_STEP + 1 },
    (_, index) => min + index * SCORE_TICK_STEP,
  );
  return { domain: [min, max] as [number, number], ticks };
};

export const latestScanAt = (projects: { lastScanAt: string | null }[]) =>
  projects
    .map((project) => project.lastScanAt)
    .filter((date): date is string => date !== null)
    .sort()
    .pop();

export const formatDelta = (t: Translate, delta: number | null | undefined) => {
  if (delta === null || delta === undefined) return null;
  if (delta > SCORE_DELTA_NEUTRAL)
    return t("dashboard.delta.up", { value: delta });
  if (delta < SCORE_DELTA_NEUTRAL)
    return t("dashboard.delta.down", { value: delta });
  return t("dashboard.delta.flat");
};

const toPoint = (cx: number, cy: number, radius: number, percent: number) => {
  const angle = Math.PI * (1 - percent / 100);
  return {
    x: cx + radius * Math.cos(angle),
    y: cy - radius * Math.sin(angle),
  };
};

export const arcPath = (
  cx: number,
  cy: number,
  radius: number,
  fromPercent: number,
  toPercent: number,
) => {
  const start = toPoint(cx, cy, radius, fromPercent);
  const end = toPoint(cx, cy, radius, toPercent);
  return `M${start.x},${start.y} A${radius},${radius} 0 0 1 ${end.x},${end.y}`;
};

export const arcPoint = toPoint;

export const activityEmphasis = (t: Translate, item: ActivityItem) => {
  const count = item.count ?? 0;
  const isPlural = count > 1;
  switch (item.type) {
    case "resolved":
      return isPlural
        ? t("dashboard.activity.bold_resolved_plural", { count })
        : t("dashboard.activity.bold_resolved");
    case "created":
      return isPlural
        ? t("dashboard.activity.bold_created_plural", { count })
        : t("dashboard.activity.bold_created");
    case "vuln":
      return isPlural
        ? `${count} ${t("dashboard.activity.bold_critical_plural")}`
        : t("dashboard.activity.bold_critical");
    default:
      return "";
  }
};

export const activitySuffix = (t: Translate, item: ActivityItem) => {
  if (item.type !== "vuln") return "";
  return t(
    (item.count ?? 0) > 1
      ? "dashboard.activity.suffix_vuln_plural"
      : "dashboard.activity.suffix_vuln",
  );
};

export const activityTarget = (item: ActivityItem) => {
  if (item.ticketId)
    return { to: "/tickets/$id", params: { id: item.ticketId } } as const;
  if (item.projectId)
    return { to: "/projects/$id", params: { id: item.projectId } } as const;
  return null;
};

const isSameLocalDay = (left: Date, right: Date) =>
  left.toDateString() === right.toDateString();

export const activityTimeLabel = (
  iso: string,
  culture: string,
  now: Date = new Date(),
) =>
  isSameLocalDay(new Date(iso), now)
    ? formatTime(iso, culture)
    : formatShortDay(iso, culture);
