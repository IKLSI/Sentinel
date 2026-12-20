export const RISK_LEVELS = [1, 2, 3, 4] as const;

export const riskBarsSx = {
  display: "inline-flex",
  alignItems: "flex-end",
  gap: "2px",
  flexShrink: 0,
} as const;

export const riskBarStyle = (level: number, filledColor: string | null) => ({
  width: 3,
  height: 4 + level * 3,
  borderRadius: 1,
  background: filledColor ?? "var(--border2)",
});
