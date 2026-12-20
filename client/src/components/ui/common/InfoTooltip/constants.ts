const TOOLTIP_BACKGROUND = "rgba(97, 97, 97, 0.92)";

export const TOOLTIP_SX = {
  maxWidth: 280,
  px: "10px",
  py: "6px",
  borderRadius: "4px",
  background: TOOLTIP_BACKGROUND,
  color: "#fff",
  fontSize: "12px",
  lineHeight: 1.45,
  boxShadow: "none",
} as const;

export const ARROW_SX = {
  color: TOOLTIP_BACKGROUND,
  "&::before": { boxShadow: "none" },
} as const;

export const LIST_SX = {
  m: 0,
  pl: "18px",
  display: "flex",
  flexDirection: "column",
} as const;
