import Box from "@mui/material/Box";
import type React from "react";
import { PANEL_SX } from "@/helpers/cardSx";

const LIST_PANEL_SX = {
  ...PANEL_SX,
  flex: 1,
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
} as const;

const REFETCH_OPACITY = 0.6;

interface ListPanelProps {
  children: React.ReactNode;
  emptyState?: React.ReactNode;
  dimmed?: boolean;
}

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
