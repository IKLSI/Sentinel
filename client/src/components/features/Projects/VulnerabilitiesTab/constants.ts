import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import { riskConfigOf } from "@/components/features/Projects/helpers";

export const COLUMN_KEYS = {
  risk: "risk",
  library: "library",
  description: "description",
  cvss: "cvss",
  epss: "epss",
  reference: "reference",
  fixedVersion: "fixedVersion",
  ticket: "ticket",
  suppression: "suppression",
} as const;

export const DEFAULT_SORT = {
  key: COLUMN_KEYS.risk,
  direction: "desc",
} as const;

export const comparators = {
  [COLUMN_KEYS.risk]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    riskConfigOf(a).weight - riskConfigOf(b).weight ||
    (a.epssScore ?? 0) - (b.epssScore ?? 0) ||
    a.cvssScore - b.cvssScore,
  [COLUMN_KEYS.library]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    a.dependencyName.localeCompare(b.dependencyName),
  [COLUMN_KEYS.description]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    a.description.localeCompare(b.description),
  [COLUMN_KEYS.cvss]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    a.cvssScore - b.cvssScore,
  [COLUMN_KEYS.epss]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    (a.epssScore ?? -1) - (b.epssScore ?? -1),
};
