import { SCORE_DELTA_NEUTRAL } from "@/components/features/Dashboard/constants";

export const hasChange = (delta: number | null | undefined): delta is number =>
  delta !== null && delta !== undefined && delta !== SCORE_DELTA_NEUTRAL;
