import InventoryOutlined from "@mui/icons-material/InventoryOutlined";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { EMPTY_STATE_SX } from "@/components/features/Projects/constants";
import { DependencyRow } from "@/components/features/Projects/DependenciesTab/_components/DependencyRow";
import { DEP_ROW_HEIGHT } from "@/components/features/Projects/DependenciesTab/constants";
import {
  buildDependencyColumns,
  comparators,
  DEFAULT_SORT,
  searchableValues,
} from "@/components/features/Projects/DependenciesTab/helpers";
import type { Props } from "@/components/features/Projects/DependenciesTab/types";
import { FindingGrid } from "@/components/features/Projects/FindingGrid";
import { buildDependencyFilterFields } from "@/components/features/Projects/filters";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { Dependency } from "@/domains/projects/types";
import { useGridControls } from "@/hooks/useGridControls";

export const DependenciesTab: React.FC<Props> = ({ dependencies }) => {
  const { t } = useTranslation();

  const fields = useMemo(
    () => buildDependencyFilterFields(t, dependencies),
    [t, dependencies],
  );

  const controls = useGridControls<Dependency>({
    rows: dependencies,
    searchableValues,
    fields,
    comparators,
    defaultSort: DEFAULT_SORT,
  });

  if (dependencies.length === 0) {
    return (
      <EmptyState
        icon={InventoryOutlined}
        title={t("tech_health.empty.no_deps_title")}
        subtitle={t("tech_health.empty.no_deps_subtitle")}
        sx={EMPTY_STATE_SX}
      />
    );
  }

  return (
    <FindingGrid<Dependency>
      controls={controls}
      fields={fields}
      columns={buildDependencyColumns(t)}
      getRowId={(dependency) => dependency.id}
      countKey="tech_health.count.deps"
      estimateRowHeight={DEP_ROW_HEIGHT}
      renderRow={(dependency) => (
        <DependencyRow key={dependency.id} dependency={dependency} />
      )}
    />
  );
};
