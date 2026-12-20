export const ecosystemSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "11px",
  color: "var(--muted2)",
  background: "var(--s3)",
  px: "7px",
  py: "2px",
  borderRadius: "var(--r-xs)",
} as const;

export const versionSx = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontFamily: "var(--font-mono)",
  fontSize: "11px",
} as const;

export const vulnCountSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--red)",
} as const;

export const manifestPathSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "10px",
  color: "var(--muted)",
  minWidth: 0,
} as const;

export const mutedSx = { color: "var(--muted)" } as const;
