import Box from "@mui/material/Box";
import type React from "react";
import { LIST_TOOLBAR_SX } from "@/components/ui/common/ListToolbar/constants";
import type { ListToolbarProps } from "@/components/ui/common/types";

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
