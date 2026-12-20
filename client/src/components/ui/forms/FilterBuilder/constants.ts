import type { PopoverState } from "@/components/ui/forms/FilterBuilder/types";
import { fadeInUp } from "@/styles/keyframes";

export const CLOSED: PopoverState = { step: "closed" };

export const popoverSx = {
  position: "absolute" as const,
  top: "calc(100% + 6px)",
  left: 0,
  zIndex: 30,
  width: "264px",
  background: "var(--s2)",
  border: "1px solid var(--border)",
  borderRadius: "var(--r-md)",
  boxShadow: "var(--sh-3)",
  overflow: "hidden",
  animation: `${fadeInUp} 0.12s ease forwards`,
};

export const OPTION_COUNT_SX = {
  flexShrink: 0,
  fontSize: "11.5px",
  fontWeight: 600,
  color: "var(--muted)",
  fontVariantNumeric: "tabular-nums",
} as const;

export const SEARCH_MIN_OPTIONS = 7;

export const FIELD_ICON_SX = {
  fontSize: 15,
  flexShrink: 0,
  color: "var(--muted2)",
} as const;

export const VALUE_HEADER_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  minHeight: "40px",
  px: "10px",
  borderBottom: "1px solid var(--border)",
  background: "var(--s1)",
} as const;

export const BACK_BUTTON_SX = {
  width: 24,
  height: 24,
  ml: "-4px",
  borderRadius: "var(--r-sm)",
  color: "var(--muted2)",
  "&:hover": { color: "var(--accent)", background: "var(--s3)" },
} as const;

export const HEADER_TITLE_SX = {
  flex: 1,
  minWidth: 0,
  fontSize: "12.5px",
  fontWeight: 650,
  color: "var(--text)",
} as const;

export const SELECTED_BADGE_SX = {
  minWidth: 18,
  height: 18,
  px: "5px",
  display: "grid",
  placeItems: "center",
  borderRadius: "6px",
  fontSize: "11px",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
  color: "#fff",
  background: "var(--accent-fill)",
} as const;

export const FOOTER_SX = {
  display: "flex",
  justifyContent: "flex-end",
  px: "8px",
  py: "6px",
  borderTop: "1px solid var(--border)",
  background: "var(--s1)",
} as const;

export const FOOTER_BUTTON_SX = {
  px: "8px",
  height: "26px",
  borderRadius: "var(--r-sm)",
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--muted2)",
  "&:hover": { color: "var(--red)", background: "var(--s3)" },
} as const;

export const CHEVRON_SX = {
  fontSize: 16,
  flexShrink: 0,
  color: "var(--muted)",
} as const;
