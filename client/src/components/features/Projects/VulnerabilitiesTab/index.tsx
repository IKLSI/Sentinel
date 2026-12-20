import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { EMPTY_STATE_SX } from "@/components/features/Projects/constants";
import { FindingGrid } from "@/components/features/Projects/FindingGrid";
import {
  buildVulnerabilityFilterFields,
  type VulnerabilityRow,
} from "@/components/features/Projects/filters";
import { VulnRow } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow";
import {
  COLUMN_KEYS,
  comparators,
  DEFAULT_SORT,
} from "@/components/features/Projects/VulnerabilitiesTab/constants";
import { searchableValues } from "@/components/features/Projects/VulnerabilitiesTab/helpers";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { VirtualTableColumn } from "@/components/ui/common/table/VirtualTable/types";
import { useGridControls } from "@/hooks/useGridControls";

export const VulnerabilitiesTab: React.FC<Props> = ({
  vulns,
  scanFailed,
  toolbarAction,
}) => {
  const { t } = useTranslation();

  const fields = useMemo(
    () => buildVulnerabilityFilterFields(t, vulns),
    [t, vulns],
  );

  const controls = useGridControls<VulnerabilityRow>({
    rows: vulns,
    searchableValues,
    fields,
    comparators,
    defaultSort: DEFAULT_SORT,
  });

  if (vulns.length === 0 && scanFailed) {
    return (
      <EmptyState
        icon={ErrorOutlineOutlined}
        tone="danger"
        title={t("tech_health.empty.scan_failed_title")}
        subtitle={t("tech_health.empty.scan_failed_subtitle")}
        sx={EMPTY_STATE_SX}
      />
    );
  }

  if (vulns.length === 0) {
    return (
      <EmptyState
        icon={TaskAltOutlined}
        tone="success"
        title={t("tech_health.empty.no_vulns_title")}
        subtitle={t("tech_health.empty.no_vulns_subtitle")}
        sx={EMPTY_STATE_SX}
      />
    );
  }

  const columns: VirtualTableColumn[] = [
    {
      key: COLUMN_KEYS.risk,
      label: t("tech_health.table.vuln.risk"),
      width: "13%",
      sortable: true,
    },
    {
      key: COLUMN_KEYS.library,
      label: t("tech_health.table.dep.library"),
      width: "14%",
      sortable: true,
    },
    {
      key: COLUMN_KEYS.description,
      label: t("tech_health.table.vuln.vulnerability"),
      width: "19%",
      sortable: true,
    },
    {
      key: COLUMN_KEYS.cvss,
      label: t("tech_health.table.vuln.cvss"),
      width: "6%",
      align: "center",
      sortable: true,
    },
    {
      key: COLUMN_KEYS.epss,
      label: t("tech_health.table.vuln.epss"),
      width: "6%",
      align: "center",
      sortable: true,
    },
    {
      key: COLUMN_KEYS.reference,
      label: t("tech_health.table.vuln.cve_ref"),
      width: "12%",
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
  ];

  return (
    <FindingGrid<VulnerabilityRow>
      controls={controls}
      fields={fields}
      columns={columns}
      getRowId={(vuln) => vuln.id}
      countKey="tech_health.count.vulns"
      action={toolbarAction}
      renderRow={(vuln, index) => (
        <VulnRow key={vuln.id} vuln={vuln} index={index} />
      )}
    />
  );
};
