import type React from "react";

export interface SectionIntroProps {
  titleId: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  spacing?: string;
}
