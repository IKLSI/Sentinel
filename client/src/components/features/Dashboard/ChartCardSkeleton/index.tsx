import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import {
  AXIS_LABELS,
  FLOW_BARS,
  GRID_LINES,
  HEADER_PLACEHOLDERS,
  shimmerSx,
  TREND_PATH,
} from "@/components/features/Dashboard/ChartCardSkeleton/constants";
import type { Props } from "@/components/features/Dashboard/ChartCardSkeleton/types";
import { RESPONSIVE_CHART_MIN_HEIGHT } from "@/components/features/Dashboard/constants";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";

export const ChartCardSkeleton: React.FC<Props> = ({ title, variant }) => (
  <DashboardCard
    title={title}
    scrollable={false}
    action={
      <Box sx={{ display: "flex", gap: "16px" }}>
        {HEADER_PLACEHOLDERS[variant].map((key) => (
          <Skeleton key={key} variant="rounded" width={64} height={14} />
        ))}
      </Box>
    }
  >
    <Box
      sx={{
        flex: 1,
        minHeight: RESPONSIVE_CHART_MIN_HEIGHT,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
    >
      <Box sx={{ position: "relative", flex: 1, ...shimmerSx }}>
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          {GRID_LINES.map((line) => (
            <Box
              key={line}
              sx={{ borderTop: "1px dashed var(--border)", width: "100%" }}
            />
          ))}
        </Box>
        {variant === "trend" ? (
          <Box
            component="svg"
            viewBox="0 0 340 90"
            preserveAspectRatio="none"
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
            }}
          >
            <defs>
              <linearGradient id="skeleton-trend" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--accent)"
                  stopOpacity={0.18}
                />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path
              d={`${TREND_PATH} L340,90 L0,90 Z`}
              fill="url(#skeleton-trend)"
            />
            <path
              d={TREND_PATH}
              fill="none"
              stroke="var(--border2)"
              strokeWidth={2}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </Box>
        ) : (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "6px",
              px: "4px",
            }}
          >
            {FLOW_BARS.map(({ id, height }) => (
              <Box
                key={id}
                sx={{
                  flex: 1,
                  height: `${height}%`,
                  borderRadius: "3px 3px 0 0",
                  background: "var(--s3)",
                }}
              />
            ))}
          </Box>
        )}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
        {AXIS_LABELS.map((label) => (
          <Skeleton key={label} variant="rounded" width={36} height={10} />
        ))}
      </Box>
    </Box>
  </DashboardCard>
);
