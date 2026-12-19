import type React from "react";
import Box from "@mui/material/Box";
import { DETAIL_PALETTE } from "@/features/tickets/pages/TicketDetailPage/constants";

interface Props {
  icon: React.ReactNode;
  label: string;
  spaced?: boolean;
}

const LABEL_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  fontFamily: "var(--font-ui)",
  fontSize: "10.5px",
  fontWeight: 700,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: DETAIL_PALETTE.sectionLabel,
  whiteSpace: "nowrap",
  "& svg": { fontSize: 15, color: "var(--muted)" },
} as const;

export const SectionDivider: React.FC<Props> = ({ icon, label, spaced }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      mt: spaced ? "32px" : "28px",
      mb: spaced ? "20px" : "14px",
    }}
  >
    <Box sx={LABEL_SX}>
      {icon}
      {label}
    </Box>
    <Box
      sx={{ flex: 1, height: "1px", background: DETAIL_PALETTE.sectionDivider }}
    />
  </Box>
);
