import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import { riskConfigOf } from "@/components/features/Projects/helpers";

export const COLUMN_KEYS = {
  risk: "risk",
  description: "description",
  cvss: "cvss",
  epss: "epss",
  fixedVersion: "fixedVersion",
  ticket: "ticket",
  suppression: "suppression",
  expand: "expand",
} as const;

export const VULN_ROW_HEIGHT = 62;

export const DEFAULT_SORT = {
  key: COLUMN_KEYS.risk,
  direction: "desc",
} as const;

export const comparators = {
  [COLUMN_KEYS.risk]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    riskConfigOf(a).weight - riskConfigOf(b).weight ||
    (a.epssScore ?? 0) - (b.epssScore ?? 0) ||
    a.cvssScore - b.cvssScore,
  [COLUMN_KEYS.description]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    a.description.localeCompare(b.description),
  [COLUMN_KEYS.cvss]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    a.cvssScore - b.cvssScore,
  [COLUMN_KEYS.epss]: (a: VulnerabilityRow, b: VulnerabilityRow) =>
    (a.epssScore ?? -1) - (b.epssScore ?? -1),
};
