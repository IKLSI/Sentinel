import SearchOutlined from "@mui/icons-material/SearchOutlined";
import InputAdornment from "@mui/material/InputAdornment";
import OutlinedInput from "@mui/material/OutlinedInput";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  width?: string | number;
  sx?: SxProps<Theme>;
  onEscape?: () => void;
  autoFocus?: boolean;
}

export const SearchInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder,
  width = "280px",
  sx,
  onEscape,
  autoFocus,
}) => (
  <OutlinedInput
    size="small"
    autoFocus={autoFocus}
    placeholder={placeholder}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Escape") onEscape?.();
    }}
    startAdornment={
      <InputAdornment position="start">
        <SearchOutlined sx={{ color: "var(--muted)", fontSize: "14px" }} />
      </InputAdornment>
    }
    sx={{
      width,
      height: "32px",
      fontSize: "12.5px",
      background: "var(--s1)",
      ...sx,
    }}
  />
);
