import AddRounded from "@mui/icons-material/AddRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import {
  DASHBOARD_ITEM_TITLE_SX,
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
} from "@/components/features/Dashboard/constants";

export const TONE_COLORS: Record<string, string> = {
  red: "var(--red)",
  green: "var(--green)",
  accent: "var(--accent)",
};

export const ICONS = {
  resolved: CheckRounded,
  created: AddRounded,
  vuln: ShieldOutlined,
} as const;

export const ITEM_SX = {
  ...DASHBOARD_ROW_SX,
  minHeight: 48,
  py: "7px",
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr)`,
  alignItems: "center",
  columnGap: "12px",
  "&.Mui-disabled": { opacity: 1 },
} as const;

export const HEADER_SX = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "baseline",
  gap: "8px",
} as const;

export const TITLE_SX = {
  ...DASHBOARD_ITEM_TITLE_SX,
  minWidth: 0,
} as const;

export const TIME_SX = {
  flexShrink: 0,
  fontSize: "11.5px",
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;
