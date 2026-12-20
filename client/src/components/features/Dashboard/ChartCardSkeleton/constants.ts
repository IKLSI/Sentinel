import { skeletonPulse } from "@/styles/keyframes";

export const GRID_LINES = ["top", "upper", "lower", "bottom"];

export const TREND_PATH =
  "M0,70 C40,64 70,52 110,56 C150,60 180,30 230,34 C270,37 300,18 340,14";

export const FLOW_BARS = [
  28, 44, 18, 60, 36, 22, 52, 30, 68, 40, 24, 56, 34, 46, 20,
].map((height, position) => ({ id: `bar-${position}`, height }));

export const AXIS_LABELS = ["first", "second", "third", "last"];

export const HEADER_PLACEHOLDERS = {
  trend: [],
  flow: ["detected", "resolved"],
} as const;

export const shimmerSx = {
  animation: `${skeletonPulse} 1.6s ease-in-out infinite`,
} as const;
