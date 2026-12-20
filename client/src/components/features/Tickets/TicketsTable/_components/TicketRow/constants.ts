export const ASSIGNEE_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  minWidth: 0,
} as const;

export const ROW_SX = {
  cursor: "pointer",
  "& > td": { py: "8px" },
} as const;

export const TITLE_CELL_SX = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minWidth: 0,
} as const;

export const TITLE_LINK_SX = {
  display: "block",
  minWidth: 0,
  textDecoration: "none",
  color: "var(--text)",
  "&:hover": { color: "var(--accent)", textDecoration: "none" },
} as const;

export const META_SX = {
  display: "flex",
  alignItems: "baseline",
  gap: "6px",
  mt: "2px",
  fontSize: "11.5px",
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;

export const REFERENCE_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "11px",
  color: "var(--muted2)",
} as const;

export const commentCountSx = (hasComments: boolean) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12.5px",
    fontWeight: 600,
    fontVariantNumeric: "tabular-nums",
    color: hasComments ? "var(--text-secondary)" : "var(--muted)",
    opacity: hasComments ? 1 : 0.7,
  }) as const;
