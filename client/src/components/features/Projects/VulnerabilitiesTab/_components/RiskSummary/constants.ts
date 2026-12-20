import { PANEL_SX } from "@/helpers/cardSx";

export const summarySx = {
  ...PANEL_SX,
  flexShrink: 0,
  overflow: "hidden",
  mb: "16px",
} as const;

export const cellsSx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "repeat(2, minmax(0, 1fr))",
    md: "repeat(4, minmax(0, 1fr))",
  },
} as const;

export const cellSx = (active: boolean, color: string) =>
  ({
    font: "inherit",
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    gap: "8px",
    px: "20px",
    py: "14px",
    borderRight: "1px solid var(--border)",
    "&:last-of-type": { borderRight: "none" },
    background: active ? "var(--s2)" : "transparent",
    boxShadow: active ? `inset 0 -2px 0 ${color}` : "none",
    transition: "background 0.15s, box-shadow 0.15s",
    "&:hover": { background: "var(--s2)" },
    "&.Mui-disabled": { opacity: 0.55 },
  }) as const;

export const cellLabelSx = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

export const cellCountSx = (color: string) =>
  ({
    fontSize: "22px",
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
    color,
  }) as const;

export const shareTrackSx = {
  height: "4px",
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

export const shareFillStyle = (percent: number, color: string) => ({
  display: "block",
  height: "100%",
  width: `${percent}%`,
  borderRadius: 999,
  background: color,
  transition: "width 0.3s ease",
});

export const PERCENT = 100;
