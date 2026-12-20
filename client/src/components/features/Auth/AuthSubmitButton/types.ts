import type React from "react";

export interface AuthSubmitButtonProps {
  children: React.ReactNode;
  loading?: boolean;
  spaced?: boolean;
  onClick?: () => void;
}
