import type { VulnerabilityRow } from "@/components/features/Projects/filters";

export interface Props {
  vuln: VulnerabilityRow;
  columnCount: number;
  expanded: boolean;
  onToggle: (vulnerabilityId: string) => void;
}
