import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { dashboardTileSx } from "@/components/features/Dashboard/constants";
import type { Props } from "@/components/features/Dashboard/UrgentTicketsCard/_components/TicketPriorityIcon/types";
import { PRIORITY_TONES } from "@/constants/severities";
import { PRIORITY_LABEL_KEYS } from "@/constants/tickets";
import { TicketPriority } from "@/enums";

const FILLED_BARS: Record<TicketPriority, number> = {
  [TicketPriority.Critical]: 3,
  [TicketPriority.High]: 3,
  [TicketPriority.Medium]: 2,
  [TicketPriority.Low]: 1,
};

const BAR_HEIGHTS = [5, 8, 11];

const BAR_WIDTH = 3;

const BAR_GAP = 2;

export const TicketPriorityIcon: React.FC<Props> = ({ priority }) => {
  const { t } = useTranslation();
  const tone = PRIORITY_TONES[priority];
  const critical = priority === TicketPriority.Critical;
  const filled = FILLED_BARS[priority];
  const width =
    BAR_HEIGHTS.length * BAR_WIDTH + (BAR_HEIGHTS.length - 1) * BAR_GAP;
  const height = BAR_HEIGHTS[BAR_HEIGHTS.length - 1];

  return (
    <Box
      role="img"
      aria-label={t(PRIORITY_LABEL_KEYS[priority])}
      sx={dashboardTileSx(tone)}
    >
      {critical ? (
        <Box
          component="span"
          aria-hidden
          sx={{ fontSize: "14px", fontWeight: 900, lineHeight: 1 }}
        >
          !
        </Box>
      ) : (
        <svg
          aria-hidden
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
        >
          {BAR_HEIGHTS.map((barHeight, index) => (
            <rect
              key={barHeight}
              x={index * (BAR_WIDTH + BAR_GAP)}
              y={height - barHeight}
              width={BAR_WIDTH}
              height={barHeight}
              rx={1}
              fill="currentColor"
              opacity={index < filled ? 1 : 0.25}
            />
          ))}
        </svg>
      )}
    </Box>
  );
};
