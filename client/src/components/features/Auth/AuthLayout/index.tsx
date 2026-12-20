import Box from "@mui/material/Box";
import type React from "react";
import {
  CARD_SX,
  PANEL_SX,
  ROOT_SX,
} from "@/components/features/Auth/AuthLayout/constants";
import type { AuthLayoutProps } from "@/components/features/Auth/AuthLayout/types";

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  aside,
  footer,
  formMaxWidth = 360,
}) => (
  <Box sx={ROOT_SX}>
    <Box sx={CARD_SX}>
      {aside}
      <Box sx={PANEL_SX}>
        <Box
          sx={{
            width: "100%",
            maxWidth: formMaxWidth,
            display: "flex",
            flexDirection: "column",
            position: "relative",
            zIndex: 1,
          }}
        >
          {children}
        </Box>
        {footer}
      </Box>
    </Box>
  </Box>
);
