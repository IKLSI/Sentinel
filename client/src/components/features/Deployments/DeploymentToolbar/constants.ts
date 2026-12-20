export const FIELD_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  minWidth: 0,
} as const;

export const CAPTION_SX = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontSize: "12px",
  fontWeight: 500,
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;

export const SELECT_SX = { width: { xs: "100%", sm: "180px" } } as const;
