import { riseInSx } from "@/components/features/Auth/styles";

export const ICON_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  strokeWidth: "1.8",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  width: "20",
  height: "20",
  stroke: "currentColor",
} as const;

export const LINKS_SX = {
  mt: "20px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "10px",
  ...riseInSx(0.74, 0.4),
} as const;

export const LINK_SX = {
  fontSize: "13px",
  color: "var(--auth-gray-500)",
  textDecoration: "none",
  "&:hover": { color: "var(--auth-gray-900)" },
} as const;

export const REGISTER_LINK_SX = {
  ...LINK_SX,
  fontWeight: 600,
  color: "var(--auth-register)",
  "&:hover": { color: "var(--auth-register-hover)" },
} as const;

export const LEGAL_LINKS_SX = {
  mt: "36px",
  "@media (min-width: 901px)": {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: "24px",
    mt: 0,
  },
} as const;
