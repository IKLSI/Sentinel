import type React from "react";

export interface AuthModalSuccessProps {
  title: string;
  subtitle: string;
}

export interface AuthPageSuccessProps {
  title: string;
  subtitle: React.ReactNode;
  failed?: boolean;
  children?: React.ReactNode;
}
