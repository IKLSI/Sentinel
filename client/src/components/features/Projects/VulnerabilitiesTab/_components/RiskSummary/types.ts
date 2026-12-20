import type React from "react";
import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import type { RiskPriority } from "@/enums";

export interface Props {
  vulns: VulnerabilityRow[];
  activePriority: RiskPriority | null;
  onSelect: (priority: RiskPriority) => void;
  remediation?: React.ReactNode;
}
