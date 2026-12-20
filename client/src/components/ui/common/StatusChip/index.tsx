import Chip from "@mui/material/Chip";
import type React from "react";
import { COLORS } from "@/components/ui/common/StatusChip/constants";
import type { StatusChipProps } from "@/components/ui/common/types";

export const StatusChip: React.FC<StatusChipProps> = ({
  variant = "gray",
  children,
}) => (
  <Chip
    label={children}
    size="small"
    sx={{
      height: "20px",
      fontSize: "12px",
      fontWeight: 600,
      fontVariantNumeric: "tabular-nums",
      backgroundColor: "transparent",
      color: COLORS[variant],
      border: "none",
      borderRadius: 0,
      "& .MuiChip-label": {
        px: 0,
        display: "flex",
        alignItems: "center",
      },
    }}
  />
);
