export const sectionTitleSx = {
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--text)",
} as const;

export const helpSx = {
  fontSize: "12px",
  color: "var(--orange)",
} as const;

export const listSx = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  maxHeight: 220,
  overflowY: "auto",
} as const;

export const rowSx = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "12px",
  flex: 1,
  minWidth: 0,
  fontSize: "12px",
} as const;

export const nameSx = {
  minWidth: 0,
  overflowWrap: "anywhere",
} as const;

export const versionSx = {
  flexShrink: 0,
  fontFamily: "var(--font-mono)",
} as const;

export const checkboxLabelSx = {
  m: 0,
  gap: "8px",
  "& .MuiFormControlLabel-label": { flex: 1, minWidth: 0 },
} as const;
