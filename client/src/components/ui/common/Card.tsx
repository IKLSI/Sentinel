import Box from "@mui/material/Box";

import type React from "react";
import { CardHeader } from "@/components/ui/common/CardHeader";
import type { CardProps } from "@/components/ui/common/types";
import { CARD_SX } from "@/helpers/cardSx";

export const Card: React.FC<CardProps> = ({ title, action, sx, children }) => (
  <Box sx={[CARD_SX, ...(Array.isArray(sx) ? sx : [sx])]}>
    <CardHeader label={title} action={action} />
    {children}
  </Box>
);
