import type { ScoringExampleLine } from "@/domains/publicScan/types";

export interface ScoreLineItemProps {
  line: ScoringExampleLine;
  label: string;
  detail: string;
  maxPoints: number;
  isFirst: boolean;
}
