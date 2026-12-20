export const BRANCH_MAX_LENGTH = 255;

export const ROOT_PATH_MAX_LENGTH = 500;

export const NO_OPTIONS: string[] = [];

export const iconSx = { fontSize: 16, color: "var(--muted)" } as const;

export const sectionSx = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
} as const;

export const sectionTitleSx = {
  display: "block",
  typography: "label",
  color: "var(--text)",
} as const;

export const rescanNoticeSx = {
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  px: "10px",
  py: "8px",
  fontSize: "12px",
  lineHeight: 1.5,
  color: "var(--text)",
  background: "var(--yellow-subtle)",
  borderRadius: "var(--r-sm)",
  "& svg": { color: "var(--yellow)" },
} as const;
