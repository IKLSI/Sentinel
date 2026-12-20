export const CHIP_SX = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  px: "8px",
  height: "26px",
  borderRadius: "var(--r)",
  border: "1px solid var(--border)",
  background: "var(--s3)",
  fontSize: "11px",
  fontWeight: 500,
  color: "var(--text-secondary)",
  maxWidth: "220px",
} as const;

export const CLICKABLE_CHIP_SX = {
  ...CHIP_SX,
  font: "inherit",
  fontSize: "11px",
  fontWeight: 500,
  transition: "background 0.12s, color 0.12s",
  "&:hover": { background: "var(--s2)" },
} as const;
