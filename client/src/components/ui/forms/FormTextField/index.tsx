import OutlinedInput from "@mui/material/OutlinedInput";
import type React from "react";
import { FormField } from "@/components/ui/forms/FormField";
import { translateKey } from "@/components/ui/forms/FormTextField/helpers";
import type { FormTextFieldProps } from "@/components/ui/forms/types";
import { resolveFieldError } from "@/helpers/validation/resolveFieldError";

export const FormTextField: React.FC<FormTextFieldProps> = ({
  id,
  label,
  registration,
  value,
  onValueChange,
  error,
  t = translateKey,
  type = "text",
  placeholder,
  autoComplete,
  autoFocus,
  required,
  readOnly,
  invalid,
  multiline,
  rows,
  endAdornment,
  inputProps,
  sx,
}) => {
  const { ref, ...field } = registration ?? {};
  const controlled = onValueChange
    ? {
        value,
        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
          onValueChange(event.target.value),
      }
    : { value };

  return (
    <FormField
      id={id}
      label={label}
      required={required}
      invalid={invalid ?? !!error}
      helperText={resolveFieldError(error, t)}
      sx={sx}
    >
      <OutlinedInput
        {...field}
        {...controlled}
        id={id}
        inputRef={ref}
        type={type}
        size="small"
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        readOnly={readOnly}
        multiline={multiline}
        rows={rows}
        endAdornment={endAdornment}
        inputProps={{
          ...(error && { "aria-describedby": `${id}-helper` }),
          ...inputProps,
        }}
      />
    </FormField>
  );
};
