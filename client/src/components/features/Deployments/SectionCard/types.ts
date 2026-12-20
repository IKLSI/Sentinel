import type React from "react";

export interface Props {
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}
