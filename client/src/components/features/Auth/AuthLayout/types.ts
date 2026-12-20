import type React from "react";

export interface AuthLayoutProps {
  children: React.ReactNode;
  aside?: React.ReactNode;
  footer?: React.ReactNode;
  formMaxWidth?: number;
}
