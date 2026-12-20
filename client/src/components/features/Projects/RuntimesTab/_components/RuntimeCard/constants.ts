import { PANEL_SX } from "@/helpers/cardSx";

export const cardSx = {
  ...PANEL_SX,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  boxShadow: "var(--sh-1)",
} as const;

export const bodySx = {
  display: "flex",
  flexDirection: "column",
  gap: "18px",
  p: "18px 20px",
} as const;

export const headSx = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
} as const;

export const identitySx = {
  display: "flex",
  flexDirection: "column",
  gap: "3px",
  minWidth: 0,
} as const;

export const nameSx = {
  m: 0,
  typography: "displayTitle",
  color: "var(--text)",
} as const;

export const versionsSx = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "8px",
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
  color: "var(--text-secondary)",
} as const;

export const otherVersionsSx = { color: "var(--muted)" } as const;

export const timelineSx = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
} as const;

export const trackSx = {
  position: "relative",
  height: "6px",
  borderRadius: "999px",
  background: "var(--s3)",
} as const;

export const trackFillStyle = (percent: number, color: string) => ({
  position: "absolute" as const,
  inset: "0 auto 0 0",
  width: `${percent}%`,
  borderRadius: 999,
  background: color,
});

export const todayMarkerStyle = (percent: number, color: string) => ({
  position: "absolute" as const,
  top: "50%",
  left: `${percent}%`,
  width: 12,
  height: 12,
  borderRadius: "50%",
  transform: "translate(-50%, -50%)",
  background: "var(--s1)",
  border: `3px solid ${color}`,
});

export const timelineLegendSx = {
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: "12px",
  fontSize: "12px",
} as const;

export const daysLabelSx = (color: string) =>
  ({
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
    color,
  }) as const;

export const eolDateSx = {
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

export const footerSx = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  minHeight: 44,
  px: "20px",
  borderTop: "1px solid var(--border)",
  background: "var(--s2)",
} as const;

export const footerLabelSx = {
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--muted2)",
} as const;
