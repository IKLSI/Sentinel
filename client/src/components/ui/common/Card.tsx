import type React from "react";
import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import { CardHeader } from "@/components/ui/common/CardHeader";
import { CARD_SX } from "@/helpers/cardSx";

interface Props {
  title: string;
  action?: React.ReactNode;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export const Card: React.FC<Props> = ({ title, action, sx, children }) => (
  <Box sx={[CARD_SX, ...(Array.isArray(sx) ? sx : [sx])]}>
    <CardHeader label={title} action={action} />
    {children}
  </Box>
);
