export const versionSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "11px",
} as const;

export const otherVersionsSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "10px",
  color: "var(--muted2)",
  marginLeft: "6px",
} as const;

export const deadlineSx = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
} as const;

export const meterSx = {
  position: "relative",
  flex: 1,
  minWidth: "40px",
  height: "4px",
  borderRadius: "2px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

export const meterFillStyle = {
  position: "absolute",
  inset: "0 auto 0 0",
  borderRadius: 2,
} as const;

export const daysLabelSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "11px",
  whiteSpace: "nowrap",
} as const;
