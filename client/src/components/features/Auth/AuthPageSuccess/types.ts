import type React from "react";

export interface AuthPageSuccessProps {
  title: string;
  subtitle: React.ReactNode;
  failed?: boolean;
  children?: React.ReactNode;
}
