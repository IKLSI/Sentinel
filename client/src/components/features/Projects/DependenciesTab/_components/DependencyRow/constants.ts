export const libraryCellSx = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minWidth: 0,
} as const;

export const libraryTextSx = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: 0,
  color: "var(--text)",
} as const;

export const relationIconSx = (direct: boolean) =>
  ({
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: "var(--r)",
    border: direct
      ? "1px solid var(--accent-border)"
      : "1px dashed var(--border2)",
    color: direct ? "var(--accent)" : "var(--muted)",
  }) as const;

export const RELATION_ICON_SX = { fontSize: 15 } as const;

export const typeSx = (prod: boolean) =>
  ({
    fontSize: "12.5px",
    fontWeight: prod ? 500 : 400,
    whiteSpace: "nowrap",
    color: prod ? "var(--text-secondary)" : "var(--muted)",
  }) as const;

export const statusSx = (color: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12.5px",
    fontWeight: 600,
    whiteSpace: "nowrap",
    color,
    "&::before": {
      content: '""',
      flexShrink: 0,
      width: 7,
      height: 7,
      borderRadius: "50%",
      background: "currentColor",
    },
  }) as const;

export const versionSx = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
  whiteSpace: "nowrap",
} as const;

export const vulnCountSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "13px",
  fontWeight: 700,
  color: "var(--red)",
} as const;

export const manifestPathSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "11px",
  color: "var(--muted)",
  minWidth: 0,
} as const;

export const mutedSx = { color: "var(--muted)" } as const;
