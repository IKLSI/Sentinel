import Box from "@mui/material/Box";

import type React from "react";
import { LoadingStatus } from "@/components/ui/common/feedback/LoadingStatus";
import type { LoadingRegionProps } from "@/components/ui/common/feedback/types";
import { DELAYED_REVEAL_SX } from "@/styles/keyframes";

export const LoadingRegion: React.FC<LoadingRegionProps> = ({
  label,
  children,
  sx,
}) => (
  <Box
    aria-busy="true"
    sx={{
      position: "relative",
      flex: 1,
      minHeight: 0,
      overflow: "hidden",
      ...sx,
    }}
  >
    <Box sx={DELAYED_REVEAL_SX}>{children}</Box>
    <LoadingStatus label={label} />
  </Box>
);
