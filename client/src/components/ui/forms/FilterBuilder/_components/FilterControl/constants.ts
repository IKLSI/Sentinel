export const INLINE_VALUES_MAX = 2;

export const segmentSx = {
  font: "inherit",
  textAlign: "inherit",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  alignSelf: "stretch",
  px: "11px",
  fontSize: "13px",
  lineHeight: "16px",
  transition: "background 0.15s, color 0.15s",
  "&:focus-visible": {
    background: "color-mix(in srgb, var(--accent) 8%, transparent)",
  },
};

export const shellSx = (open: boolean, active: boolean) => ({
  display: "inline-flex",
  alignItems: "center",
  maxWidth: "100%",
  height: "34px",
  flexShrink: 0,
  borderRadius: "10px",
  overflow: "hidden",
  background: active
    ? "color-mix(in srgb, var(--accent) 7%, var(--s1))"
    : "var(--s1)",
  border: "1px solid",
  borderColor:
    open || active
      ? "color-mix(in srgb, var(--accent) 45%, var(--border))"
      : "var(--border)",
  boxShadow: open
    ? "0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)"
    : "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  transition: "border-color 0.15s, box-shadow 0.15s, background 0.15s",
  "&:hover": {
    borderColor:
      open || active
        ? "color-mix(in srgb, var(--accent) 45%, var(--border))"
        : "var(--border2)",
  },
});

export const chevronSx = (open: boolean) => ({
  fontSize: 16,
  flexShrink: 0,
  opacity: 0.7,
  transform: open ? "rotate(180deg)" : "none",
  transition: "transform 0.15s",
});
