import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import type React from "react";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { EMPTY_STATE_SX } from "@/components/features/Projects/constants";
import { FindingGrid } from "@/components/features/Projects/FindingGrid";
import {
  buildVulnerabilityFilterFields,
  type VulnerabilityRow,
} from "@/components/features/Projects/filters";
import { RiskSummary } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskSummary";
import { VulnRow } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow";
import {
  comparators,
  DEFAULT_SORT,
  VULN_ROW_HEIGHT,
} from "@/components/features/Projects/VulnerabilitiesTab/constants";
import {
  activePriorityOf,
  buildVulnerabilityColumns,
  priorityCriterion,
  searchableValues,
} from "@/components/features/Projects/VulnerabilitiesTab/helpers";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { RiskPriority } from "@/enums";
import { useGridControls } from "@/hooks/useGridControls";

export const VulnerabilitiesTab: React.FC<Props> = ({
  vulns,
  scanFailed,
  remediation,
}) => {
  const { t } = useTranslation();

  const fields = useMemo(
    () => buildVulnerabilityFilterFields(t, vulns),
    [t, vulns],
  );

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpanded = useCallback(
    (vulnerabilityId: string) =>
      setExpandedId((current) =>
        current === vulnerabilityId ? null : vulnerabilityId,
      ),
    [],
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

  const columns = buildVulnerabilityColumns(t);
  const activePriority = activePriorityOf(controls.criterion);

  const selectPriority = (priority: RiskPriority) =>
    controls.setCriterion(priorityCriterion(priority, activePriority));

  return (
    <>
      <RiskSummary
        vulns={vulns}
        activePriority={activePriority}
        onSelect={selectPriority}
        remediation={remediation}
      />
      <FindingGrid<VulnerabilityRow>
        controls={controls}
        fields={fields}
        columns={columns}
        getRowId={(vuln) => vuln.id}
        countKey="tech_health.count.vulns"
        estimateRowHeight={VULN_ROW_HEIGHT}
        renderRow={(vuln) => (
          <VulnRow
            key={vuln.id}
            vuln={vuln}
            columnCount={columns.length}
            expanded={vuln.id === expandedId}
            onToggle={toggleExpanded}
          />
        )}
      />
    </>
  );
};
