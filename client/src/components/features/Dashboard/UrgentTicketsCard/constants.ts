import {
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
} from "@/components/features/Dashboard/constants";

export const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

export const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  py: "7px",
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) auto`,
  alignItems: "center",
  columnGap: "12px",
} as const;

const AVATAR_SX = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
} as const;

export const ASSIGNEE_SX = {
  ...AVATAR_SX,
  background: "var(--accent-subtle)",
  color: "var(--accent)",
  fontWeight: 700,
  fontSize: "10.5px",
} as const;

export const UNASSIGNED_SX = {
  ...AVATAR_SX,
  border: "1.5px dashed var(--border2)",
  color: "var(--muted2)",
} as const;
