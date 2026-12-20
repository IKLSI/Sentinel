import InfoOutlined from "@mui/icons-material/InfoOutlined";
import SearchRounded from "@mui/icons-material/SearchRounded";
import Box from "@mui/material/Box";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import type React from "react";
import { InfoTooltip } from "@/components/ui/common/InfoTooltip";
import {
  INFO_SX,
  INPUT_SX,
} from "@/components/ui/forms/HelpSearchField/constants";
import type { HelpSearchFieldProps } from "@/components/ui/forms/types";

export const HelpSearchField: React.FC<HelpSearchFieldProps> = ({
  value,
  onChange,
  placeholder,
  helpLabel,
  helpTitle,
  helpItems,
  width = "380px",
}) => {
  return (
    <OutlinedInput
      size="small"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape") onChange("");
      }}
      placeholder={placeholder}
      startAdornment={
        <InputAdornment position="start" sx={{ mr: "8px", ml: 0 }}>
          <SearchRounded className="search-icon" sx={{ fontSize: 17 }} />
        </InputAdornment>
      }
      endAdornment={
        <InputAdornment position="end" sx={{ ml: "4px" }}>
          <InfoTooltip title={helpTitle} items={helpItems}>
            <Box
              component="span"
              tabIndex={0}
              aria-label={helpLabel}
              sx={INFO_SX}
            >
              <InfoOutlined sx={{ fontSize: 15 }} />
            </Box>
          </InfoTooltip>
        </InputAdornment>
      }
      sx={{ ...INPUT_SX, width: { xs: "100%", sm: width } }}
    />
  );
};
