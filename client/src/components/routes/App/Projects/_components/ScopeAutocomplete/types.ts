import type React from "react";

export interface Props {
  id: string;
  label: string;
  icon: React.ReactNode;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  loading: boolean;
  maxLength: number;
  placeholder: string;
  hint?: React.ReactNode;
  noOptionsText?: string;
  optionLabel?: (option: string) => string;
}
