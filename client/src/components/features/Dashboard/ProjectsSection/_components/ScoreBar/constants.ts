import { SCORE_MIN } from "@/components/features/Dashboard/constants";

export const TRACK_SX = {
  position: "relative",
  mt: "9px",
  height: "6px",
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

const segmentSx = (from: number, to: number) =>
  ({
    position: "absolute",
    top: 0,
    bottom: 0,
    left: `${from}%`,
    width: `${to - from}%`,
  }) as const;

export const fillSx = (tone: string, score: number) =>
  ({
    ...segmentSx(SCORE_MIN, score),
    borderRadius: "999px",
    background: tone,
  }) as const;

export const thresholdSx = (minScore: number) =>
  ({
    ...segmentSx(minScore, minScore),
    width: "2px",
    background: "var(--s1)",
  }) as const;
