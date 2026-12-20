import { tint } from "@/helpers/tint";

export const riskCellSx = (color: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12.5px",
    fontWeight: 600,
    whiteSpace: "nowrap",
    color,
  }) as const;

export const titleSx = {
  minWidth: 0,
  color: "var(--text)",
} as const;

export const metaSx = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  columnGap: "14px",
  rowGap: "2px",
  mt: "5px",
  minWidth: 0,
} as const;

const metaItemSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  whiteSpace: "nowrap",
  fontSize: "12px",
  lineHeight: "18px",
} as const;

export const metaIconSx = { fontSize: 14 } as const;

export const packageSx = {
  ...metaItemSx,
  fontFamily: "var(--font-mono)",
  color: "var(--text-secondary)",
  "& svg": { color: "var(--muted)" },
} as const;

export const packageNameSx = { fontWeight: 650, color: "var(--text)" } as const;

export const packageVersionSx = { color: "var(--muted)" } as const;

export const referenceSx = {
  ...metaItemSx,
  fontFamily: "var(--font-mono)",
  fontWeight: 600,
  color: "var(--cyan)",
  textDecoration: "none",
  borderRadius: "var(--r-xs)",
  "&:hover, &:focus-visible": { textDecoration: "underline" },
} as const;

export const externalIconSx = { fontSize: 12, opacity: 0.7 } as const;

export const alertFlagSx = {
  ...metaItemSx,
  gap: "4px",
  px: "7px",
  borderRadius: "var(--r-sm)",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.02em",
  color: "var(--on-solid)",
  background: "var(--red)",
  boxShadow: "0 0 0 3px var(--red-subtle)",
} as const;

export const alertFlagIconSx = { fontSize: 13 } as const;

export const devFlagSx = {
  ...metaItemSx,
  fontWeight: 600,
  color: "var(--muted2)",
} as const;

export const cvssSx = (color: string, solid: boolean) =>
  ({
    display: "inline-flex",
    justifyContent: "center",
    px: "8px",
    py: "3px",
    borderRadius: "var(--r-sm)",
    fontSize: "12.5px",
    fontWeight: 700,
    lineHeight: 1.2,
    fontVariantNumeric: "tabular-nums",
    color: solid ? "var(--on-solid)" : color,
    background: solid ? color : tint(color, 14),
  }) as const;

export const epssSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  fontSize: "12px",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
  color: "var(--text-secondary)",
} as const;

export const epssTrackSx = {
  width: 36,
  height: "4px",
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

const MIN_EPSS_FILL_PERCENT = 4;

const PERCENT = 100;

export const epssFillStyle = (score: number) => ({
  display: "block",
  height: "100%",
  width: `${Math.max(score * PERCENT, MIN_EPSS_FILL_PERCENT)}%`,
  borderRadius: 999,
  background: "var(--purple)",
});

export const versionSx = {
  whiteSpace: "nowrap",
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
} as const;

export const mutedSx = { color: "var(--muted)" } as const;

export const tooltipLinesSx = {
  display: "flex",
  flexDirection: "column",
  gap: "3px",
} as const;

export const rowToggleSx = (expanded: boolean) =>
  ({
    width: 28,
    height: 28,
    color: expanded ? "var(--accent)" : "var(--muted)",
    "& svg": {
      fontSize: 18,
      transition: "transform 0.15s",
      transform: expanded ? "rotate(90deg)" : "none",
    },
  }) as const;

export const INTERACTIVE_SELECTOR = "a, button, input, [role='button']";
