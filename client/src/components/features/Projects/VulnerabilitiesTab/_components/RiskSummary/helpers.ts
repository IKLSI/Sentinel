import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import { RiskPriority } from "@/enums";

export const countByPriority = (vulns: VulnerabilityRow[]) => {
  const counts = new Map<string, number>(
    Object.values(RiskPriority).map((priority) => [priority, 0]),
  );
  for (const { priority } of vulns)
    counts.set(priority, (counts.get(priority) ?? 0) + 1);
  return counts;
};
