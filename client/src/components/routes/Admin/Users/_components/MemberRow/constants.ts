import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const ROW_SX = {
  "& > td": { py: "8px" },
} as const;

export const NAME_SX = {
  color: "var(--text)",
  minWidth: 0,
} as const;

export const EMAIL_SX = {
  mt: "2px",
  fontSize: "11.5px",
  color: "var(--muted)",
  ...TEXT_ELLIPSIS_SX,
} as const;

export const CELL_TEXT_SX = {
  fontSize: "13px",
  color: "var(--text-secondary)",
  ...TEXT_ELLIPSIS_SX,
} as const;

export const ROLE_SELECT_SX = {
  "& .MuiSelect-select": { fontSize: "13px", py: "4px" },
} as const;

export const ROLE_OPTION_SX = { fontSize: "13px" } as const;
