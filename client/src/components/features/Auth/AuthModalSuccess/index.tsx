import Box from "@mui/material/Box";
import type React from "react";
import type { AuthModalSuccessProps } from "@/components/features/Auth/AuthModalSuccess/types";

export const AuthModalSuccess: React.FC<AuthModalSuccessProps> = ({
  title,
  subtitle,
}) => (
  <Box sx={{ textAlign: "center", py: "8px" }}>
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--text)",
        mx: "auto",
        mb: "14px",
      }}
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 10l4 4 8-8"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Box>
    <Box
      sx={{
        fontSize: "14px",
        fontWeight: 700,
        color: "var(--text)",
        letterSpacing: "-0.02em",
        mb: "5px",
      }}
    >
      {title}
    </Box>
    <Box
      sx={{
        fontSize: "12.5px",
        color: "var(--muted2)",
        lineHeight: 1.65,
      }}
    >
      {subtitle}
    </Box>
  </Box>
);
