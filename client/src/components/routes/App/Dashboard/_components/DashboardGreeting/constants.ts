import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
  minHeight: "34px",
} as const;

export const TITLE_SX = {
  m: 0,
  fontFamily: "var(--font-display)",
  fontSize: { xs: "20px", md: "24px" },
  fontWeight: 600,
  fontVariationSettings: '"opsz" 48',
  letterSpacing: "-0.025em",
  lineHeight: 1.1,
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

export const NAME_SX = {
  fontWeight: 800,
  background:
    "linear-gradient(100deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 55%, var(--cyan)) 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

export const STATUS_SX = {
  display: { xs: "none", sm: "inline-flex" },
  alignItems: "center",
  gap: "6px",
  flexShrink: 0,
  height: "30px",
  pl: "12px",
  pr: "12px",
  borderRadius: "999px",
  background: "var(--s1)",
  border: "1px solid var(--border)",
  boxShadow: "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  fontFamily: "var(--font-ui)",
  fontSize: "12px",
  fontWeight: 500,
  letterSpacing: "-0.005em",
  color: "var(--text-secondary)",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
} as const;

export const DOT_SX = {
  width: 7,
  height: 7,
  borderRadius: "50%",
  background: "var(--green)",
  boxShadow: "0 0 0 3px color-mix(in srgb, var(--green) 20%, transparent)",
  mr: "2px",
} as const;

export const DAY_SX = {
  color: "var(--text)",
  fontWeight: 700,
  letterSpacing: "-0.01em",
} as const;

export const TIME_SX = {
  color: "var(--muted2)",
  fontWeight: 500,
} as const;
