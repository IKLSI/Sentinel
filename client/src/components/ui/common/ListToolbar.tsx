import type React from "react";
import Box from "@mui/material/Box";

const LIST_TOOLBAR_CONTROL_HEIGHT = "34px";

export const LIST_TOOLBAR_BUTTON_SX = {
  height: LIST_TOOLBAR_CONTROL_HEIGHT,
  px: "14px",
} as const;

export const LIST_TOOLBAR_SECONDARY_BUTTON_SX = {
  height: LIST_TOOLBAR_CONTROL_HEIGHT,
  px: "12px",
} as const;

const LIST_TOOLBAR_SX = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
  p: "8px",
  mb: "12px",
  flexShrink: 0,
  position: "relative",
  zIndex: 2,
  background: "var(--s1)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
} as const;

interface ListToolbarProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export const ListToolbar: React.FC<ListToolbarProps> = ({
  children,
  actions,
}) => (
  <Box sx={LIST_TOOLBAR_SX}>
    {children}
    <Box sx={{ flex: 1 }} />
    {actions}
  </Box>
);
