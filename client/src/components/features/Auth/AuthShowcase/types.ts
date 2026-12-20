import type React from "react";

interface AuthShowcaseItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  iconStyle: React.CSSProperties;
}

export interface AuthShowcaseProps {
  headline: string;
  headlineLead?: string;
  headlineAccent: string;
  subtitle: string;
  items: AuthShowcaseItem[];
  decor?: React.ReactNode;
  showLogo?: boolean;
}
