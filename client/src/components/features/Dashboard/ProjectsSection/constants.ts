import {
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
  dashboardTileSx,
} from "@/components/features/Dashboard/constants";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

export const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  minHeight: 46,
  py: "4px",
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) 52px`,
  alignItems: "center",
  columnGap: "12px",
} as const;

export const gradeTileSx = (tone: string) =>
  ({
    ...dashboardTileSx(tone),
    fontFamily: "var(--font-display)",
    fontSize: "15px",
    fontWeight: 800,
  }) as const;

export const NAME_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: "17px",
  letterSpacing: "-0.01em",
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

export const SCORE_COLUMN_SX = {
  height: "32px",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  fontVariantNumeric: "tabular-nums",
} as const;

export const SCORE_SX = {
  fontFamily: "var(--font-display)",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: "17px",
  letterSpacing: "-0.01em",
  color: "var(--text)",
} as const;
