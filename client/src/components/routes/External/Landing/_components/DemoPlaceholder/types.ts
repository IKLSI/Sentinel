import type { DemoMode } from "@/components/features/Landing/Demo/constants";

export interface Props {
  onActivate?: (mode: DemoMode) => void;
}
