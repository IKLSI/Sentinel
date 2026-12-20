import type { InputBaseComponentProps } from "@mui/material/InputBase";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import type { CommentAttachment } from "@/components/ui/common/types";
import type { FormTextField } from "@/components/ui/forms/FormTextField";
import type { ScanFrequency } from "@/enums";

export interface CommentEditorProps {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  minHeight?: number;
  borderColor?: string;
  attachments?: CommentAttachment[];
  onRemoveAttachment?: (index: number) => void;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  actions?: React.ReactNode;
}

export interface FormFieldProps {
  id: string;
  label?: string;
  required?: boolean;
  invalid?: boolean;
  helperText?: string;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export interface FormSelectFieldProps {
  id: string;
  label?: string;
  registration?: UseFormRegisterReturn;
  value?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export interface FormTextFieldProps {
  id: string;
  label?: string;
  registration?: UseFormRegisterReturn;
  value?: string;
  onValueChange?: (value: string) => void;
  error?: FieldError;
  t?: (key: string) => string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  required?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  multiline?: boolean;
  rows?: number;
  endAdornment?: React.ReactNode;
  inputProps?: InputBaseComponentProps;
  sx?: SxProps<Theme>;
}

export interface HelpSearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  helpLabel: string;
  helpTitle: string;
  helpItems: string[];
  width?: string;
}

export type PasswordTextFieldProps = Omit<
  React.ComponentProps<typeof FormTextField>,
  "type" | "endAdornment"
> & {
  showPassword?: boolean;
  onToggleShow?: () => void;
  showLabel: string;
  hideLabel: string;
};

export interface SaveFooterProps {
  onSave: () => void;
  saving: boolean;
  disabled: boolean;
  label: string;
  savingLabel: string;
  py?: string;
}

export interface ScanFrequencyPickerProps {
  value: ScanFrequency;
  onChange: (frequency: ScanFrequency) => void;
  disabled?: boolean;
}

export interface SearchInputProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  width?: string | number;
  sx?: SxProps<Theme>;
  onEscape?: () => void;
  autoFocus?: boolean;
}
