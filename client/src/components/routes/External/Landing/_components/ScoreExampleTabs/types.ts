import type { ScoringExample } from "@/domains/publicScan/types";

export interface Props {
  examples: ScoringExample[];
  selected: number;
  selectedExample: ScoringExample;
  onSelect: (index: number) => void;
  panelId: string;
}
