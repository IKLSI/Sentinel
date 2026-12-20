import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

export interface Props {
  labelPrefix: string;
  passwordRegistration: UseFormRegisterReturn;
  confirmRegistration: UseFormRegisterReturn;
  passwordError?: FieldError;
  confirmError?: FieldError;
  required?: boolean;
}
