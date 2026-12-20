import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import type React from "react";
import { LABEL_SX } from "@/components/ui/forms/FormField/constants";
import type { FormFieldProps } from "@/components/ui/forms/types";

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  required,
  invalid,
  helperText,
  sx,
  children,
}) => (
  <FormControl fullWidth required={required} error={invalid} sx={sx}>
    {label && (
      <FormLabel htmlFor={id} sx={LABEL_SX}>
        {label}
      </FormLabel>
    )}
    {children}
    {helperText && (
      <FormHelperText id={`${id}-helper`}>{helperText}</FormHelperText>
    )}
  </FormControl>
);
