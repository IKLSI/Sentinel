export const ACTIONS_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  flexShrink: 0,
} as const;

export const ACTION_ICON_SX = { fontSize: 15 } as const;

export const REMOVE_TOKEN_SX = {
  color: "var(--red)",
  borderColor: "color-mix(in srgb, var(--red) 35%, transparent)",
  "&:hover": {
    color: "var(--red)",
    borderColor: "color-mix(in srgb, var(--red) 60%, transparent)",
    background: "color-mix(in srgb, var(--red) 8%, transparent)",
  },
} as const;
