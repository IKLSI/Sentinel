import { PROFILE_CARD_SX } from "@/components/routes/App/Profile/constants";

export const SKELETON_ROWS = ["first", "second"];

export const ROW_SX = {
  px: "16px",
  py: "11px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  borderBottom: "1px solid var(--border)",
} as const;

export const ICON_SX = {
  width: 32,
  height: 32,
  borderRadius: "var(--r)",
  display: "grid",
  placeItems: "center",
  background: "var(--s2)",
  color: "var(--muted2)",
  flexShrink: 0,
} as const;

export const REVOKE_OTHERS_SX = {
  px: "10px",
  color: "var(--text-secondary)",
  "&:hover": { color: "var(--red)", background: "transparent" },
} as const;

export const REVOKE_SX = {
  color: "var(--muted)",
  "&:hover": {
    color: "var(--red)",
    background: "color-mix(in srgb, var(--red) 8%, transparent)",
  },
} as const;

export const SESSIONS_CARD_SX = {
  ...PROFILE_CARD_SX,
  flex: "0 1 auto",
  minHeight: "150px",
} as const;

export const SESSIONS_LIST_SX = {
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  "& > :last-of-type": { borderBottom: "none" },
} as const;
