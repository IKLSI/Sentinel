export const createButtonSx = {
  p: 0,
  cursor: "pointer",
  width: 26,
  height: 26,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "var(--r-sm)",
  color: "var(--muted)",
  transition: "color 0.12s",
  "&:hover": { color: "var(--accent)" },
  "&:disabled": { cursor: "default", opacity: 0.5 },
} as const;

export const referenceSx = {
  font: "inherit",
  textAlign: "inherit",
  cursor: "pointer",
  display: "inline-flex",
  fontFamily: "var(--font-mono)",
} as const;
