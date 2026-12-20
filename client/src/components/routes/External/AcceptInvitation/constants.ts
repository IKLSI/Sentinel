import type React from "react";

export const STEP_KEYS = ["step1", "step2", "step3"] as const;

export const NAME_ROW_SX = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "12px",
} as const;

export const STEP_ICON_STYLE: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: "50%",
  background: "color-mix(in srgb, var(--auth-indigo-300) 15%, transparent)",
  border:
    "1px solid color-mix(in srgb, var(--auth-indigo-300) 30%, transparent)",
  color: "color-mix(in srgb, var(--auth-indigo-300) 90%, transparent)",
  fontSize: 11,
  fontWeight: 700,
};
