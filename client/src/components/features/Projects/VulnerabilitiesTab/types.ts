import type React from "react";
import type { VulnerabilityRow } from "@/components/features/Projects/filters";

export interface Props {
  vulns: VulnerabilityRow[];
  scanFailed?: boolean;
  remediation?: React.ReactNode;
}
