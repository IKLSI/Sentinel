import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";

export interface Props {
  title: string;
  source?: string;
  note?: string;
  canvasSx?: SxProps<Theme>;
  children: React.ReactNode;
}
