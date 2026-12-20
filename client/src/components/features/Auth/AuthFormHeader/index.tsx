import Box from "@mui/material/Box";
import type React from "react";
import type { AuthFormHeaderProps } from "@/components/features/Auth/AuthFormHeader/types";
import { riseInSx } from "@/components/features/Auth/styles";

export const AuthFormHeader: React.FC<AuthFormHeaderProps> = ({
  title,
  subtitle,
}) => (
  <Box sx={{ mb: "28px", ...riseInSx(0.44) }}>
    <Box
      component="h2"
      sx={{
        m: "0 0 5px",
        fontFamily: "var(--font-display)",
        fontSize: "26px",
        fontWeight: 800,
        letterSpacing: "-0.04em",
        color: "var(--auth-gray-900)",
      }}
    >
      {title}
    </Box>
    <Box
      component="p"
      sx={{ m: 0, fontSize: "13px", color: "var(--auth-gray-500)" }}
    >
      {subtitle}
    </Box>
  </Box>
);
