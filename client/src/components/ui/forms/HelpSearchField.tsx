import type React from "react";
import Box from "@mui/material/Box";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import SearchRounded from "@mui/icons-material/SearchRounded";
import { AppTooltip } from "@/components/ui/common/AppTooltip";

const INPUT_SX = {
  height: "34px",
  pl: "12px",
  pr: "5px",
  fontSize: "13px",
  borderRadius: "10px",
  background: "var(--s1)",
  boxShadow: "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  transition: "box-shadow 0.15s",
  "& .MuiOutlinedInput-input": {
    height: "100%",
    py: 0,
    boxSizing: "border-box",
  },
  "& .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--border)",
    transition: "border-color 0.15s",
  },
  "&:hover .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--border2)",
  },
  "& .MuiOutlinedInput-input::placeholder": {
    color: "var(--muted)",
    opacity: 1,
  },
  "& .MuiInputAdornment-root": {
    height: "auto",
    maxHeight: "none",
  },
  "& .search-icon": {
    display: "block",
    transform: "translateY(1px)",
    color: "var(--muted)",
    transition: "color 0.15s",
  },
  "&.Mui-focused": {
    boxShadow: "0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)",
    "& .search-icon": { color: "var(--accent)" },
  },
  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
    borderColor: "var(--accent)",
    borderWidth: "1px",
  },
} as const;

const INFO_SX = {
  display: "grid",
  placeItems: "center",
  width: 24,
  height: 24,
  borderRadius: "7px",
  color: "var(--muted)",
  cursor: "help",
  transition: "color 0.15s",
  "&:hover": { color: "var(--accent)" },
  "& svg": { display: "block", transform: "translateY(1px)" },
} as const;

const HELP_LIST_SX = {
  m: 0,
  mt: "4px",
  pl: "16px",
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  helpLabel: string;
  helpTitle: string;
  helpItems: string[];
  width?: string;
}

export const HelpSearchField: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  helpLabel,
  helpTitle,
  helpItems,
  width = "380px",
}) => {
  const help = (
    <Box>
      <Box sx={{ fontWeight: 600 }}>{helpTitle}</Box>
      <Box component="ul" sx={HELP_LIST_SX}>
        {helpItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </Box>
    </Box>
  );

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
          <AppTooltip title={help}>
            <Box
              component="span"
              tabIndex={0}
              aria-label={helpLabel}
              sx={INFO_SX}
            >
              <InfoOutlined sx={{ fontSize: 15 }} />
            </Box>
          </AppTooltip>
        </InputAdornment>
      }
      sx={{ ...INPUT_SX, width: { xs: "100%", sm: width } }}
    />
  );
};
