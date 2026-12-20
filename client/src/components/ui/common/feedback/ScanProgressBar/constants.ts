import { progressSweep, REDUCED_MOTION } from "@/styles/keyframes";

const SEGMENT_SX = {
  position: "relative",
  flex: 1,
  height: "5px",
  borderRadius: "999px",
  overflow: "hidden",
  transition: "background 0.4s ease",
} as const;

const ACTIVE_SEGMENT_SX = {
  background: "color-mix(in srgb, var(--accent) 28%, transparent)",
  "&::after": {
    content: '""',
    position: "absolute",
    inset: 0,
    background:
      "linear-gradient(90deg, transparent, var(--accent), transparent)",
    animation: `${progressSweep} 1.1s ease-in-out infinite`,
  },
  [REDUCED_MOTION]: {
    background: "var(--accent)",
    "&::after": { display: "none" },
  },
} as const;

export const segmentSx = (step: number, currentStep: number) => {
  if (step < currentStep) return { ...SEGMENT_SX, background: "var(--accent)" };
  if (step === currentStep) return { ...SEGMENT_SX, ...ACTIVE_SEGMENT_SX };
  return { ...SEGMENT_SX, background: "var(--border)" };
};
