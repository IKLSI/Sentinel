import Box from "@mui/material/Box";
import type React from "react";
import { CardsBackdrop } from "@/components/ui/common/feedback/EmptyState/_components/CardsBackdrop";
import {
  BADGE,
  ICON_SIZE,
  TONE_COLORS,
} from "@/components/ui/common/feedback/EmptyState/_components/Illustration/constants";
import { percentOf } from "@/components/ui/common/feedback/EmptyState/_components/Illustration/helpers";
import type { Props } from "@/components/ui/common/feedback/EmptyState/_components/Illustration/types";
import {
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from "@/components/ui/common/feedback/EmptyState/constants";
import { tint } from "@/helpers/tint";

export const Illustration: React.FC<Props> = ({ icon: Icon, tone, width }) => {
  const color = TONE_COLORS[tone];

  return (
    <Box
      aria-hidden
      sx={{
        position: "relative",
        width,
        aspectRatio: `${VIEW_WIDTH} / ${VIEW_HEIGHT}`,
      }}
    >
      <CardsBackdrop />
      <Box
        sx={{
          position: "absolute",
          left: percentOf(BADGE.x, VIEW_WIDTH),
          top: percentOf(BADGE.y, VIEW_HEIGHT),
          width: percentOf(BADGE.size, VIEW_WIDTH),
          aspectRatio: "1",
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          background: tint(color, 12),
          border: `1px solid ${tint(color, 30)}`,
        }}
      >
        <Icon sx={{ fontSize: (width * ICON_SIZE) / VIEW_WIDTH, color }} />
      </Box>
    </Box>
  );
};
