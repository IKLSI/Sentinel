import type { PopoverState } from "@/components/ui/forms/FilterBuilder/types";
import { fadeInUp } from "@/styles/keyframes";

export const CLOSED: PopoverState = { step: "closed" };

export const popoverSx = {
  position: "absolute" as const,
  top: "calc(100% + 6px)",
  left: 0,
  zIndex: 30,
  width: "236px",
  background: "var(--s2)",
  border: "1px solid var(--border)",
  borderRadius: "var(--r-md)",
  boxShadow: "var(--sh-3)",
  overflow: "hidden",
  animation: `${fadeInUp} 0.12s ease forwards`,
};
