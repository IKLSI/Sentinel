import Box from "@mui/material/Box";
import type React from "react";
import { tint } from "@/helpers/tint";

const DOT_SX = {
  width: 6,
  height: 6,
  borderRadius: "50%",
  background: "currentColor",
  flexShrink: 0,
} as const;

interface Props {
  tone: string;
  dot?: boolean;
  children: React.ReactNode;
}

export const TonePill: React.FC<Props> = ({ tone, dot = false, children }) => (
  <Box
    component="span"
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: "5px",
      maxWidth: "100%",
      px: "9px",
      py: "2px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      lineHeight: 1.5,
      whiteSpace: "nowrap",
      color: tone,
      background: tint(tone, 10),
    }}
  >
    {dot && <Box component="span" sx={DOT_SX} />}
    {children}
  </Box>
);
