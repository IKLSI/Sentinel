import type { VulnerabilityRow } from "@/components/features/Projects/filters";

export const searchableValues = (vuln: VulnerabilityRow) => [
  vuln.description,
  vuln.dependencyName,
  vuln.cveId,
  vuln.cveAlias,
];
