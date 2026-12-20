import Box from "@mui/material/Box";
import type React from "react";
import type { Props } from "@/components/layout/Sidebar/_components/SectionHeader/types";

export const SectionHeader: React.FC<Props> = ({ label, mt }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: "8px",
      px: "8px",
      pt: "8px",
      pb: "4px",
      mt: mt ?? 0,
      "&::after": {
        content: '""',
        flex: 1,
        height: "1px",
        background: "var(--border)",
      },
    }}
  >
    <Box
      component="span"
      sx={{
        fontSize: "10.5px",
        fontWeight: 700,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "var(--muted)",
        whiteSpace: "nowrap",
        flexShrink: 0,
      }}
    >
      {label}
    </Box>
  </Box>
);
