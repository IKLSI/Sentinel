import Box from "@mui/material/Box";
import type React from "react";
import { DEFAULT_SX } from "@/components/layout/PageContainer/constants";
import type { PageContainerProps } from "@/components/layout/types";

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  sx,
}) => <Box sx={{ ...DEFAULT_SX, ...sx }}>{children}</Box>;
