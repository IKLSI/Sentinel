import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";
import type { SnackbarState } from "@/contexts/types";

export interface PageContainerProps {
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

export interface SentinelLogoProps {
  width?: number;
  height?: number;
}

export interface SentinelWordmarkProps {
  height?: number;
}

export interface SnackbarViewportProps {
  snackbar: SnackbarState;
  closeSnackbar: () => void;
  runAction: () => void;
}
