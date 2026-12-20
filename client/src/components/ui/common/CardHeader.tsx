import Box from "@mui/material/Box";
import type React from "react";

interface Props {
  label: string;
  action?: React.ReactNode;
}

export const CardHeader: React.FC<Props> = ({ label, action }) => (
  <Box
    sx={{
      px: "16px",
      minHeight: "52px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "12px",
      borderBottom: "1px solid var(--border)",
      background: "var(--s1)",
    }}
  >
    <Box
      component="h3"
      sx={{
        m: 0,
        minWidth: 0,
        typography: "displayTitle",
        color: "var(--text)",
      }}
    >
      {label}
    </Box>
    {action}
  </Box>
);
