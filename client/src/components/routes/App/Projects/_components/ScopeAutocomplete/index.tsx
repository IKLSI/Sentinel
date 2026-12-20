import Autocomplete from "@mui/material/Autocomplete";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import type React from "react";
import {
  fieldHintSx,
  fieldLabelSx,
  optionSx,
} from "@/components/routes/App/Projects/_components/ScopeAutocomplete/constants";
import {
  identity,
  scopeInputSlotProps,
} from "@/components/routes/App/Projects/_components/ScopeAutocomplete/helpers";
import type { Props } from "@/components/routes/App/Projects/_components/ScopeAutocomplete/types";

export const ScopeAutocomplete: React.FC<Props> = ({
  id,
  label,
  icon,
  options,
  value,
  onChange,
  disabled,
  loading,
  maxLength,
  placeholder,
  hint,
  noOptionsText,
  optionLabel = identity,
}) => (
  <Box>
    <Box component="label" htmlFor={id} sx={fieldLabelSx}>
      {label}
    </Box>
    <Autocomplete
      id={id}
      freeSolo
      fullWidth
      size="small"
      options={options}
      inputValue={value}
      onInputChange={(_, nextValue) => onChange(nextValue)}
      disabled={disabled}
      loading={loading}
      noOptionsText={noOptionsText}
      renderOption={({ key, ...props }, option) => (
        <Box component="li" key={key} {...props} sx={optionSx}>
          {optionLabel(option)}
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          slotProps={scopeInputSlotProps(params, icon, loading, maxLength)}
        />
      )}
    />
    {hint && <Box sx={fieldHintSx}>{hint}</Box>}
  </Box>
);
