import { tint } from "@/helpers/tint";

export const gradeTileSx = (tone: string) =>
  ({
    width: 38,
    height: 38,
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: "11px",
    color: tone,
    background: `color-mix(in srgb, ${tone} 12%, var(--s1))`,
    boxShadow: `inset 0 0 0 1px ${tint(tone, 22)}`,
    fontFamily: "var(--font-display)",
    fontSize: "18px",
    fontWeight: 700,
    lineHeight: 1,
  }) as const;

export const AVERAGE_SX = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  fontSize: "12px",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

export const AVERAGE_TRACK_SX = {
  width: 90,
  height: 6,
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

export const AVERAGE_VALUE_SX = {
  minWidth: "22px",
  textAlign: "right",
  fontFamily: "var(--font-display)",
  fontSize: "14px",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
} as const;
