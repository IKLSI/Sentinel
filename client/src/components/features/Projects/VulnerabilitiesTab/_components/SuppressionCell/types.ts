import type { VulnerabilitySuppression } from "@/domains/projects/types";

export interface Props {
  findingKey: string;
  vulnerabilityLabel: string;
  suppression?: VulnerabilitySuppression | null;
}
