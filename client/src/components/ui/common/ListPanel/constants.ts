import { PANEL_SX } from "@/helpers/cardSx";

export const REFETCH_OPACITY = 0.6;

export const LIST_PANEL_SX = {
  ...PANEL_SX,
  flex: 1,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
} as const;
