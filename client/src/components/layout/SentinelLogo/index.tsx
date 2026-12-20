import { type FC, useId } from "react";
import {
  EDGE_INSET,
  LETTER_PATH,
  PERIOD,
  TILE_RADIUS,
  TILE_SIZE,
} from "@/components/layout/SentinelLogo/constants";
import type { SentinelLogoProps } from "@/components/layout/types";

export const SentinelLogo: FC<SentinelLogoProps> = ({
  width = 28,
  height = 28,
}) => {
  const tileGradientId = useId();

  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        flexShrink: 0,
        width,
        height,
        lineHeight: 0,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        viewBox={`0 0 ${TILE_SIZE} ${TILE_SIZE}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={tileGradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1E1E23" />
            <stop offset="1" stopColor="#0C0C0F" />
          </linearGradient>
        </defs>
        <rect
          width={TILE_SIZE}
          height={TILE_SIZE}
          rx={TILE_RADIUS}
          fill={`url(#${tileGradientId})`}
        />
        <rect
          x={EDGE_INSET}
          y={EDGE_INSET}
          width={TILE_SIZE - EDGE_INSET * 2}
          height={TILE_SIZE - EDGE_INSET * 2}
          rx={TILE_RADIUS - EDGE_INSET}
          fill="none"
          stroke="rgba(255,255,255,.07)"
          strokeWidth={EDGE_INSET * 2}
        />
        <path fill="#F7F7F5" d={LETTER_PATH} />
        <rect
          x={PERIOD.x}
          y={PERIOD.y}
          width={PERIOD.size}
          height={PERIOD.size}
          fill="#818CF8"
        />
      </svg>
    </span>
  );
};
