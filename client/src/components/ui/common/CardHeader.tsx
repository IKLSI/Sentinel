import type React from "react";
import Box from "@mui/material/Box";

interface Props {
  label: string;
  action?: React.ReactNode;
  display?: boolean;
}

export const CardHeader: React.FC<Props> = ({
  label,
  action,
  display = false,
}) => {
  if (display) {
    return (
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
  }

  return (
    <Box
      sx={{
        px: "16px",
        minHeight: "40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        borderBottom: "1px solid var(--border)",
        background: "var(--s2)",
      }}
    >
      <Box
        component="h3"
        sx={{
          m: 0,
          typography: "cardTitle",
          color: "var(--text)",
        }}
      >
        {label}
      </Box>
      {action}
    </Box>
  );
};
