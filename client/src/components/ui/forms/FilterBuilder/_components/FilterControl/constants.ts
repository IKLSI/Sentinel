export const INLINE_VALUES_MAX = 2;

const ACTIVE_BORDER = "color-mix(in srgb, var(--accent) 40%, var(--border))";

export const shellSx = (open: boolean, active: boolean) => ({
  display: "inline-flex",
  alignItems: "center",
  maxWidth: "100%",
  height: "34px",
  flexShrink: 0,
  borderRadius: "10px",
  background: "var(--s1)",
  border: "1px solid",
  borderColor: open || active ? ACTIVE_BORDER : "var(--border)",
  boxShadow: open
    ? "0 0 0 3px color-mix(in srgb, var(--accent) 12%, transparent)"
    : "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  transition: "border-color 0.15s, box-shadow 0.15s",
  "&:hover": {
    borderColor: open || active ? ACTIVE_BORDER : "var(--border2)",
  },
});

const SEGMENT_SX = {
  font: "inherit",
  display: "flex",
  alignItems: "center",
  alignSelf: "stretch",
  fontSize: "13px",
  lineHeight: "16px",
  transition: "color 0.15s, background 0.15s",
  "&:focus-visible": {
    background: "color-mix(in srgb, var(--accent) 8%, transparent)",
  },
} as const;

export const emptyTriggerSx = (open: boolean) =>
  ({
    ...SEGMENT_SX,
    gap: "7px",
    pl: "11px",
    pr: "9px",
    borderRadius: "9px",
    fontWeight: 600,
    color: open ? "var(--accent)" : "var(--text-secondary)",
    "& .filter-icon": {
      fontSize: 16,
      color: open ? "var(--accent)" : "var(--muted2)",
      transition: "color 0.15s",
    },
    "&:hover": {
      color: "var(--accent)",
      background: "var(--accent-subtle)",
      "& .filter-icon": { color: "var(--accent)" },
    },
  }) as const;

export const FIELD_TRIGGER_SX = {
  ...SEGMENT_SX,
  gap: "7px",
  pl: "11px",
  pr: "10px",
  flexShrink: 0,
  borderRadius: "9px 0 0 9px",
  fontWeight: 600,
  color: "var(--text-secondary)",
  "& .filter-icon": { fontSize: 16, color: "var(--accent)" },
  "&:hover": { color: "var(--accent)" },
} as const;

export const DIVIDER_SX = {
  width: "1px",
  height: "16px",
  flexShrink: 0,
  background: "var(--border2)",
} as const;

export const VALUES_TRIGGER_SX = {
  ...SEGMENT_SX,
  gap: "6px",
  pl: "10px",
  pr: "4px",
  minWidth: 0,
  fontWeight: 650,
  color: "var(--accent)",
  "&:hover .values-text": { textDecoration: "underline" },
} as const;

export const OVERFLOW_BADGE_SX = {
  flexShrink: 0,
  height: "18px",
  px: "6px",
  display: "inline-grid",
  placeItems: "center",
  borderRadius: "6px",
  fontSize: "11px",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
  color: "var(--accent)",
  background: "var(--accent-subtle)",
} as const;

export const CLEAR_BUTTON_SX = {
  width: 22,
  height: 22,
  mr: "6px",
  flexShrink: 0,
  borderRadius: "50%",
  color: "var(--muted)",
  transition: "color 0.15s, background 0.15s",
  "&:hover": {
    color: "var(--red)",
    background: "color-mix(in srgb, var(--red) 10%, transparent)",
  },
} as const;

export const chevronSx = (open: boolean) => ({
  fontSize: 16,
  flexShrink: 0,
  color: "var(--muted)",
  transform: open ? "rotate(180deg)" : "none",
  transition: "transform 0.15s",
});
