import { tint } from "@/helpers/tint";

export const DASHBOARD_ACTIVITY_LIMIT = 6;

export const GAUGE_SIZE = 190;

export const GAUGE_THICKNESS = 15;

export const DONUT_SIZE = 112;

export const DONUT_THICKNESS = 13;

export const DONUT_GAP_DEGREES = 3;

export const RING_SIZE = 38;

const RING_STROKE_WIDTH = 4;

const CIRCULAR_PROGRESS_VIEWBOX = 44;

export const RING_THICKNESS =
  (RING_STROKE_WIDTH * CIRCULAR_PROGRESS_VIEWBOX) / RING_SIZE;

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

export const DASHBOARD_ROW_TITLE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: 1.35,
  letterSpacing: "-0.01em",
  color: "var(--text)",
} as const;

export const DASHBOARD_ROW_SUBTITLE_SX = {
  mt: "3px",
  fontSize: "11.5px",
  lineHeight: 1.4,
  color: "var(--muted2)",
} as const;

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

export const dashboardIconTileSx = (tone: string) =>
  ({
    width: 36,
    height: 36,
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: "10px",
    color: tone,
    background: `color-mix(in srgb, ${tone} 10%, var(--s1))`,
    boxShadow: `inset 0 0 0 1px ${tint(tone, 14)}`,
  }) as const;
