export const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
} as const;

export const TITLE_SX = {
  m: 0,
  fontFamily: "var(--font-display)",
  fontSize: { xs: "18px", md: "22px" },
  fontWeight: 650,
  lineHeight: 1.2,
  letterSpacing: "-0.02em",
  color: "var(--text)",
} as const;

export const META_SX = {
  display: "flex",
  alignItems: "center",
  gap: "9px",
  mt: "6px",
  fontSize: "12px",
  color: "var(--muted2)",
  minWidth: 0,
} as const;

export const REFERENCE_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "11.5px",
  fontWeight: 600,
  color: "var(--text-secondary)",
} as const;

export const PROJECT_LINK_SX = {
  "& .ticket-project-link": {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: "inherit",
    textDecoration: "none",
    "& svg": { fontSize: 14, color: "var(--muted)" },
    "&:hover": { color: "var(--accent)" },
    "&:hover svg": { color: "var(--accent)" },
  },
} as const;
