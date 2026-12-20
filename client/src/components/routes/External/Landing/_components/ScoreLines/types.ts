import type { ScoringExample } from "@/domains/publicScan/types";

export interface ScoreLinesProps {
  example: ScoringExample;
  maxScore: number;
  decayConstant: number;
}
