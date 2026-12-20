import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";

export interface Props {
  selected: boolean;
  onClick: () => void;
  preview: React.ReactNode;
  previewSx: SxProps<Theme>;
  footerBackground: string;
  icon: React.ReactNode;
  label: string;
  labelColor: string;
}
