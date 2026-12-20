export const PROFILE_CARD_SX = {
  display: "flex",
  flexDirection: "column",
  flexShrink: 0,
} as const;

export const SCROLL_AREA_SX = {
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  overflowX: "hidden",
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  pr: "4px",
} as const;

export const LEGAL_LINKS_SX = {
  position: "absolute",
  left: 0,
  right: 0,
  bottom: "2px",
} as const;

export const GDPR_ACTION_SX = { minWidth: "160px" } as const;

export const VERSION_BADGE_SX = {
  position: "fixed",
  bottom: "10px",
  right: "14px",
  fontSize: "10px",
  color: "var(--muted)",
  fontFamily: "var(--font-mono)",
  letterSpacing: "0.04em",
  userSelect: "none",
  pointerEvents: "none",
} as const;
