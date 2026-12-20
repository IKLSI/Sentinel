import NativeSelect from "@mui/material/NativeSelect";
import OutlinedInput from "@mui/material/OutlinedInput";

import type React from "react";

import { FormField } from "@/components/ui/forms/FormField";
import type { FormSelectFieldProps } from "@/components/ui/forms/types";

export const FormSelectField: React.FC<FormSelectFieldProps> = ({
  id,
  label,
  registration,
  value,
  onValueChange,
  disabled,
  sx,
  children,
}) => {
  const { ref, ...field } = registration ?? {};
  const controlled = onValueChange
    ? {
        value,
        onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
          onValueChange(event.target.value),
      }
    : {};

  return (
    <FormField id={id} label={label} sx={sx}>
      <NativeSelect
        {...field}
        {...controlled}
        id={id}
        disabled={disabled}
        inputRef={ref}
        input={<OutlinedInput size="small" />}
      >
        {children}
      </NativeSelect>
    </FormField>
  );
};
