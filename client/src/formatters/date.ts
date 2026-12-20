import { NO_VALUE } from "@/constants/display";
import type { Language } from "@/enums";

const UNIT_SECONDS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
  ["second", 1],
];

function largestUnit(iso: string): {
  unit: Intl.RelativeTimeFormatUnit;
  value: number;
} {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const [unit, size] =
    UNIT_SECONDS.find(([, size]) => Math.abs(seconds) >= size) ??
    UNIT_SECONDS[UNIT_SECONDS.length - 1];

  return { unit, value: Math.round(seconds / size) };
}

export function formatRelativeToNow(iso: string, culture: Language): string {
  const { unit, value } = largestUnit(iso);
  const relative = new Intl.RelativeTimeFormat(culture, {
    numeric: "auto",
  }).format(value, unit);

  return relative.charAt(0).toUpperCase() + relative.slice(1);
}

export function formatElapsedParts(
  iso: string,
  culture: Language,
): { value: string; unit: string } {
  const { unit, value } = largestUnit(iso);
  const parts = new Intl.NumberFormat(culture, {
    style: "unit",
    unit,
    unitDisplay: "long",
  }).formatToParts(Math.abs(value));
  const join = (types: Intl.NumberFormatPartTypes[]) =>
    parts
      .filter((part) => types.includes(part.type))
      .map((part) => part.value)
      .join("")
      .trim();

  return { value: join(["integer", "group"]), unit: join(["unit"]) };
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toLocalIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isoDateInDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toLocalIsoDate(date);
}

export function formatDate(iso: string | null, locale: string): string {
  if (!iso) return NO_VALUE;
  return new Date(iso).toLocaleDateString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(DATE_ONLY_PATTERN.test(iso) && { timeZone: "UTC" }),
  });
}

export function formatDateTime(iso: string | null, locale: string): string {
  if (!iso) return NO_VALUE;
  return new Date(iso).toLocaleString(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDay(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    ...(DATE_ONLY_PATTERN.test(iso) && { timeZone: "UTC" }),
  });
}

export function formatShortDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatLongDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}
