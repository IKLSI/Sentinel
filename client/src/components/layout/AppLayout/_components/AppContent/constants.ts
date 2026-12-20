import {
  EASE_OUT_EXPO,
  pageProgress,
  REDUCED_MOTION,
} from "@/styles/keyframes";

export const SIDEBAR_GAP = 12;

export const PROGRESS_BAR_SX = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  height: 2,
  zIndex: 9999,
  pointerEvents: "none",
  background: "var(--accent)",
  transformOrigin: "left center",
  animation: `${pageProgress} 0.6s ${EASE_OUT_EXPO} forwards`,
  [REDUCED_MOTION]: { display: "none" },
} as const;
