import Chip from "@mui/material/Chip";
import type React from "react";

export type StatusVariant =
  "red" | "orange" | "yellow" | "green" | "blue" | "gray" | "slate";

const COLORS: Record<StatusVariant, string> = {
  red: "var(--red)",
  orange: "var(--orange)",
  yellow: "var(--yellow)",
  green: "var(--green)",
  blue: "var(--accent)",
  gray: "var(--muted2)",
  slate: "var(--slate)",
};

interface StatusChipProps {
  variant?: StatusVariant;
  children: React.ReactNode;
}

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
