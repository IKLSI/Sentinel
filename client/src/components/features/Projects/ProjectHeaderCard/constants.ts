export const SCAN_DAY_SX = { color: "var(--text)", fontWeight: 600 } as const;

export const SCAN_ERROR_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  px: "24px",
  py: "8px",
  fontSize: "12.5px",
  borderTop: "1px solid color-mix(in srgb, var(--red) 16%, var(--border))",
  background: "color-mix(in srgb, var(--red) 5%, var(--s1))",
} as const;

export const FAILURE_CAUSE_TRIGGER_SX = {
  display: "inline-flex",
  color: "var(--red)",
  opacity: 0.7,
  cursor: "help",
  transition: "opacity 0.12s",
  "&:hover, &:focus-visible": { opacity: 1 },
} as const;

export const META_ICON_SX = { fontSize: 14, color: "var(--muted)" } as const;

export const META_TEXT_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  fontSize: "12px",
  color: "var(--muted2)",
} as const;
