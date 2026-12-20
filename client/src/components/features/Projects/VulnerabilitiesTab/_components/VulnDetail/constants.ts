import { PANEL_SX } from "@/helpers/cardSx";
import { fadeInUp, REDUCED_MOTION } from "@/styles/keyframes";

export const CVSS_SEGMENTS = Array.from({ length: 10 }, (_, index) => index);

export const cellSx = {
  p: "4px 16px 16px",
  background: "var(--s2)",
  cursor: "default",
} as const;

export const gridSx = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr)",
  gap: "12px",
  animation: `${fadeInUp} 0.16s ease both`,
  [REDUCED_MOTION]: { animation: "none" },
} as const;

export const boxSx = {
  ...PANEL_SX,
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  minWidth: 0,
  p: "14px 16px",
} as const;

export const boxTitleSx = {
  m: 0,
  typography: "overline",
  color: "var(--muted)",
} as const;

export const descriptionSx = {
  fontSize: "12.5px",
  lineHeight: 1.55,
  color: "var(--text-secondary)",
  overflowWrap: "anywhere",
} as const;

export const advisoryLinkSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  alignSelf: "flex-start",
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--accent)",
  textDecoration: "none",
  "&:hover, &:focus-visible": { textDecoration: "underline" },
} as const;

export const reasonsSx = {
  m: 0,
  p: 0,
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "5px",
  fontSize: "12.5px",
  color: "var(--text-secondary)",
} as const;

export const reasonSx = (color: string) =>
  ({
    display: "flex",
    alignItems: "baseline",
    gap: "8px",
    "&::before": {
      content: '""',
      flexShrink: 0,
      width: 6,
      height: 6,
      borderRadius: "50%",
      transform: "translateY(-1px)",
      background: color,
    },
  }) as const;

export const gaugeSx = {
  display: "flex",
  gap: "3px",
  mt: "auto",
} as const;

export const gaugeSegmentStyle = (filledColor: string | null) => ({
  flex: 1,
  height: 6,
  borderRadius: 2,
  background: filledColor ?? "var(--s3)",
});

export const statusLineSx = (color: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "12.5px",
    fontWeight: 600,
    color,
  }) as const;

export const captionSx = {
  fontSize: "12px",
  color: "var(--muted2)",
} as const;

export const EXTERNAL_ICON_SX = { fontSize: 13 } as const;

export const fixVersionSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "14px",
} as const;
