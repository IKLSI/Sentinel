import type { FC } from "react";
import {
  BRAND_NAME,
  SIGNAL_SQUARE,
  VIEWBOX,
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
  WORDMARK_PATH,
} from "@/components/layout/SentinelWordmark/constants";
import type { SentinelWordmarkProps } from "@/components/layout/types";

export const SentinelWordmark: FC<SentinelWordmarkProps> = ({
  height = 18,
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox={VIEWBOX}
    height={height}
    width={(height * VIEWBOX_WIDTH) / VIEWBOX_HEIGHT}
    role="img"
    aria-label={BRAND_NAME}
    style={{ display: "block", flexShrink: 0 }}
  >
    <path fill="currentColor" d={WORDMARK_PATH} />
    <rect
      fill="var(--accent, #4f46e5)"
      x={SIGNAL_SQUARE.x}
      y={SIGNAL_SQUARE.y}
      width={SIGNAL_SQUARE.size}
      height={SIGNAL_SQUARE.size}
    />
  </svg>
);
