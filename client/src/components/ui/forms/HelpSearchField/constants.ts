export const INPUT_SX = {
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

export const INFO_SX = {
  display: "grid",
  placeItems: "center",
  width: 24,
  height: 24,
  borderRadius: "7px",
  color: "var(--muted)",
  cursor: "help",
  transition: "color 0.15s",
  "&:hover": { color: "var(--text-secondary)" },
  "& svg": { display: "block", transform: "translateY(1px)" },
} as const;
