import Box from "@mui/material/Box";
import type React from "react";
import {
  LIST_PANEL_SX,
  REFETCH_OPACITY,
} from "@/components/ui/common/ListPanel/constants";
import type { ListPanelProps } from "@/components/ui/common/types";

export const ListPanel: React.FC<ListPanelProps> = ({
  children,
  emptyState,
  dimmed = false,
}) => (
  <Box sx={LIST_PANEL_SX}>
    {emptyState || (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
          opacity: dimmed ? REFETCH_OPACITY : 1,
          transition: "opacity 0.15s",
        }}
      >
        {children}
      </Box>
    )}
  </Box>
);
