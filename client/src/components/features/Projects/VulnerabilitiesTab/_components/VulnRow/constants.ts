export const RISK_LEVELS = [1, 2, 3, 4] as const;

export const referenceSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "10px",
  color: "var(--cyan)",
  background: "var(--cyan-subtle)",
  px: "7px",
  py: "3px",
  borderRadius: "var(--r-xs)",
  textDecoration: "underline",
  whiteSpace: "nowrap",
} as const;

export const scoreSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "11px",
  color: "var(--text)",
} as const;

export const referencesSx = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
};

export const versionSx = { whiteSpace: "nowrap" } as const;

export const tooltipLinesSx = {
  display: "flex",
  flexDirection: "column",
  gap: "3px",
} as const;

export const riskCellSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
} as const;

export const riskBarsSx = {
  display: "inline-flex",
  alignItems: "flex-end",
  gap: "2px",
} as const;

export const riskLabelSx = {
  fontSize: "12px",
  color: "var(--text)",
  whiteSpace: "nowrap",
} as const;

export const knownExploitedIconSx = {
  fontSize: 14,
  color: "var(--red)",
} as const;

export const riskBarStyle = (level: number, filledColor: string | null) => ({
  width: 3,
  height: 4 + level * 3,
  borderRadius: 1,
  background: filledColor ?? "var(--border2)",
});
