import Chip from "@mui/material/Chip";
import type React from "react";
import type {
  StatusChipProps,
  StatusVariant,
} from "@/components/ui/common/types";

const COLORS: Record<StatusVariant, string> = {
  red: "var(--red)",
  orange: "var(--orange)",
  yellow: "var(--yellow)",
  green: "var(--green)",
  blue: "var(--accent)",
  gray: "var(--muted2)",
  slate: "var(--slate)",
};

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
