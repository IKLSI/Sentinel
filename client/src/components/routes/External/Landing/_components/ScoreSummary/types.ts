import type { ScoringExample, ScoringModel } from "@/domains/publicScan/types";

export interface ScoreSummaryProps {
  example: ScoringExample;
  grades: ScoringModel["grades"];
}
