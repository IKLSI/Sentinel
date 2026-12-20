export const GRID_SX = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
  gap: "1px",
  background: "var(--border)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  overflow: "hidden",
} as const;

export const CELL_SX = {
  background: "var(--s1)",
  p: "12px 16px",
  minWidth: 0,
} as const;

export const LABEL_SX = {
  typography: "overline",
  color: "var(--muted2)",
  mb: "6px",
} as const;

export const VALUE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text)",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  flexWrap: "wrap",
  minWidth: 0,
} as const;

export const VERSION_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
} as const;
