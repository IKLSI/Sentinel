import type { AutocompleteRenderInputParams } from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import type React from "react";

export const identity = (option: string) => option;

export const scopeInputSlotProps = (
  params: AutocompleteRenderInputParams,
  icon: React.ReactNode,
  loading: boolean,
  maxLength: number,
) => ({
  ...params.slotProps,
  input: {
    ...params.slotProps.input,
    startAdornment: <InputAdornment position="start">{icon}</InputAdornment>,
    endAdornment: (
      <>
        {loading && <CircularProgress color="inherit" size={14} />}
        {params.slotProps.input.endAdornment}
      </>
    ),
  },
  htmlInput: {
    ...params.slotProps.htmlInput,
    maxLength,
    style: { fontFamily: "var(--font-mono)", fontSize: "12px" },
  },
});
