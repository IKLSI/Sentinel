import { tint } from "@/helpers/tint";

export const GAUGE_SIZE = 190;

export const GAUGE_THICKNESS = 15;

export const DONUT_SIZE = 112;

export const DONUT_THICKNESS = 13;

export const DONUT_GAP_DEGREES = 3;

const CHART_MIN_HEIGHT = 140;

export const RESPONSIVE_CHART_MIN_HEIGHT = { xs: CHART_MIN_HEIGHT, lg: 0 };

export const SCORE_AXIS_PADDING = 5;

export const SCORE_TICK_STEP = 10;

export const CHART_AXIS_TICK = { fontSize: 10.5, fill: "var(--muted)" };

export const SCORE_MIN = 0;

export const SCORE_MAX = 100;

export const CHART_GRADIENT_ID = "dashboard-score-area";

export const GAUGE_BANDS = [
  { from: 0, to: 45, color: "var(--red)" },
  { from: 45, to: 60, color: "var(--orange)" },
  { from: 60, to: 75, color: "var(--yellow)" },
  { from: 75, to: 90, color: "var(--teal)" },
  { from: 90, to: 100, color: "var(--green)" },
] as const;

export const GAUGE_BAND_GAP = 0.6;

export const DEPENDENCY_STATUS_COLORS = {
  upToDate: "var(--teal)",
  minorUpdate: "var(--accent)",
  majorUpdate: "var(--yellow)",
  endOfLife: "var(--purple)",
  vulnerable: "var(--red)",
} as const;

export const SCORE_DELTA_NEUTRAL = 0;

export const DASHBOARD_LAYOUT_SX = {
  height: { xs: "auto", lg: "100vh" },
  minHeight: "100vh",
  overflowY: { xs: "auto", lg: "hidden" },
  boxSizing: "border-box",
  p: "16px 20px",
  display: "grid",
  gridTemplateRows: {
    xs: "auto",
    lg: "auto auto minmax(0, 1fr) minmax(0, 1fr)",
  },
  gap: "14px",
} as const;

export const DASHBOARD_TOP_ROW_SX = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    lg: "minmax(0, 2fr) minmax(0, 1fr)",
  },
  gap: "14px",
  minHeight: 0,
} as const;

export const DASHBOARD_BOTTOM_ROW_SX = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    lg: "repeat(3, minmax(0, 1fr))",
  },
  gap: "14px",
  minHeight: 0,
} as const;

export const FLOW_SERIES = [
  { key: "detected", color: "var(--accent)" },
  { key: "resolved", color: "var(--green)" },
] as const;

export const DASHBOARD_ROW_SX = {
  width: "100%",
  minHeight: 48,
  px: "10px",
  textAlign: "left",
  borderRadius: "var(--r-md)",
  "&:hover": {
    background: "color-mix(in srgb, var(--accent) 4%, var(--s1))",
    boxShadow: "inset 0 0 0 1px var(--accent-border)",
  },
  "&.Mui-focusVisible": { outline: "2px solid var(--accent)" },
} as const;

export const DASHBOARD_CODE_CHIP_SX = {
  flexShrink: 0,
  height: "14px",
  px: "5px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "4px",
  fontFamily: "var(--font-mono)",
  whiteSpace: "nowrap",
  fontSize: "10px",
  fontWeight: 600,
  color: "var(--text-secondary)",
  background: "var(--s2)",
  boxShadow: "inset 0 0 0 1px var(--border)",
} as const;

export const DASHBOARD_TILE_SIZE = 34;

export const dashboardTileSx = (tone: string) =>
  ({
    width: DASHBOARD_TILE_SIZE,
    height: DASHBOARD_TILE_SIZE,
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: "10px",
    color: tone,
    background: tint(tone, 10),
    boxShadow: `inset 0 0 0 1px ${tint(tone, 18)}`,
  }) as const;

export const DASHBOARD_ITEM_TITLE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: "17px",
  letterSpacing: "-0.01em",
  overflowWrap: "anywhere",
  color: "var(--text)",
} as const;

export const DASHBOARD_ITEM_META_SX = {
  mt: "3px",
  minHeight: "14px",
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "6px",
  rowGap: "3px",
  minWidth: 0,
  fontSize: "11.5px",
  lineHeight: "14px",
  overflowWrap: "anywhere",
  color: "var(--muted2)",
} as const;
