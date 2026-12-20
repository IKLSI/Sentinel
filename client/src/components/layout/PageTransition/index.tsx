import Box from "@mui/material/Box";
import { useLocation } from "@tanstack/react-router";
import type React from "react";
import { TRANSITION_SX } from "@/components/layout/PageTransition/constants";
import type { Props } from "@/components/layout/PageTransition/types";

export const PageTransition: React.FC<Props> = ({ children }) => {
  const pathname = useLocation({ select: (location) => location.pathname });
  return (
    <Box key={pathname} sx={TRANSITION_SX}>
      {children}
    </Box>
  );
};
