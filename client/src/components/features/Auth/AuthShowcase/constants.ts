import { riseInSx } from "@/components/features/Auth/styles";

export const FIRST_ITEM_DELAY = 0.52;

export const ITEM_DELAY_STEP = 0.1;

export const ITEM_SX = {
  display: "flex",
  alignItems: "center",
  gap: "15px",
  padding: "15px 18px",
  borderRadius: "var(--r-md)",
  background: "rgba(48, 44, 96, 0.42)",
  border: "1px solid rgba(255, 255, 255, 0.14)",
  backdropFilter: "blur(10px)",
} as const;

export const ICON_SX = {
  width: 30,
  height: 30,
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "var(--r)",
} as const;

export const PANEL_SX = {
  width: "50%",
  flexShrink: 0,
  display: { xs: "none", md: "flex" },
  flexDirection: "column",
  justifyContent: "center",
  p: { md: "36px 44px", lg: "56px" },
  position: "relative",
  overflow: "hidden",
  color: "#fff",
  background: [
    "radial-gradient(60% 45% at 88% 8%, color-mix(in srgb, var(--auth-violet-400) 30%, transparent) 0%, transparent 60%)",
    "linear-gradient(160deg, rgba(24, 20, 62, 0.42) 0%, rgba(20, 17, 50, 0.34) 45%, rgba(14, 12, 38, 0.66) 100%)",
    "radial-gradient(75% 65% at 5% 22%, rgba(16, 13, 45, 0.5) 0%, transparent 62%)",
    "radial-gradient(80% 80% at 0% 100%, rgba(12, 10, 34, 0.42) 0%, transparent 60%)",
    "var(--auth-photo) 40% 42% / cover no-repeat",
    "var(--auth-indigo-950)",
  ].join(", "),
  "&::before": {
    content: '""',
    position: "absolute",
    top: -80,
    right: -80,
    width: 340,
    height: 340,
    background:
      "radial-gradient(ellipse, rgba(255, 255, 255, 0.1) 0%, transparent 65%)",
    pointerEvents: "none",
  },
} as const;

export const DOT_GRID_SX = {
  position: "absolute",
  inset: 0,
  opacity: 0.18,
  pointerEvents: "none",
  backgroundImage:
    "radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.09) 1px, transparent 0)",
  backgroundSize: "28px 28px",
} as const;

export const LOGO_SX = {
  position: "absolute",
  top: 44,
  left: 48,
  zIndex: 1,
  display: "inline-flex",
  alignItems: "center",
  padding: "7px 14px 7px 9px",
  borderRadius: "var(--r-xl)",
  background: "rgba(255, 255, 255, 0.12)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
  backdropFilter: "blur(8px)",
  ...riseInSx(0.3, 0.6),
} as const;
