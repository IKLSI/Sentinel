import {
  contentEnter,
  EASE_OUT_EXPO,
  REDUCED_MOTION,
} from "@/styles/keyframes";

export const TRANSITION_SX = {
  "& > *:nth-of-type(n + 2)": {
    animation: `${contentEnter} 0.5s ${EASE_OUT_EXPO} 0.04s both`,
    willChange: "opacity, transform",
  },
  [REDUCED_MOTION]: {
    "& > *": { animation: "none" },
  },
} as const;
