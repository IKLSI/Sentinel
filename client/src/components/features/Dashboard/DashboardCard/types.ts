import type React from "react";

export interface Props {
  title: string;
  action?: React.ReactNode;
  scrollable?: boolean;
  children: React.ReactNode;
}
