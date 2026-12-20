import {
  GRID_FILTER_FIELDS,
  type VulnerabilityRow,
} from "@/components/features/Projects/filters";
import { COLUMN_KEYS } from "@/components/features/Projects/VulnerabilitiesTab/constants";
import type { VirtualTableColumn } from "@/components/ui/common/table/VirtualTable/types";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { RiskPriority } from "@/enums";
import type { Translate } from "@/types/i18n";

export const searchableValues = (vuln: VulnerabilityRow) => [
  vuln.description,
  vuln.dependencyName,
  vuln.cveId,
  vuln.cveAlias,
];

const isRiskPriority = (value: string | undefined): value is RiskPriority =>
  Object.values<string | undefined>(RiskPriority).includes(value);

export const activePriorityOf = (criterion: FilterCriterion | null) => {
  if (criterion?.field !== GRID_FILTER_FIELDS.risk) return null;
  const [priority, ...others] = criterion.values;
  return others.length === 0 && isRiskPriority(priority) ? priority : null;
};

export const priorityCriterion = (
  priority: RiskPriority,
  activePriority: RiskPriority | null,
): FilterCriterion | null =>
  priority === activePriority
    ? null
    : { field: GRID_FILTER_FIELDS.risk, values: [priority] };

export const buildVulnerabilityColumns = (
  t: Translate,
): VirtualTableColumn[] => [
  {
    key: COLUMN_KEYS.risk,
    label: t("tech_health.table.vuln.risk"),
    width: "14%",
    sortable: true,
  },
  {
    key: COLUMN_KEYS.description,
    label: t("tech_health.table.vuln.vulnerability"),
    width: "35%",
    sortable: true,
  },
  {
    key: COLUMN_KEYS.cvss,
    label: t("tech_health.table.vuln.cvss"),
    width: "7%",
    align: "center",
    sortable: true,
  },
  {
    key: COLUMN_KEYS.epss,
    label: t("tech_health.table.vuln.epss"),
    width: "10%",
    align: "center",
    sortable: true,
  },
  {
    key: COLUMN_KEYS.fixedVersion,
    label: t("tech_health.table.vuln.fixed_version"),
    width: "13%",
  },
  {
    key: COLUMN_KEYS.ticket,
    label: t("tech_health.table.ticket"),
    width: "9%",
    align: "center",
  },
  {
    key: COLUMN_KEYS.suppression,
    label: t("tech_health.table.vuln.exception"),
    width: "8%",
    align: "center",
  },
  {
    key: COLUMN_KEYS.expand,
    label: "",
    width: "4%",
    align: "center",
  },
];
