import type React from "react";

export interface LandingSectionProps {
  id?: string;
  labelledBy: string;
  tinted?: boolean;
  children: React.ReactNode;
}
