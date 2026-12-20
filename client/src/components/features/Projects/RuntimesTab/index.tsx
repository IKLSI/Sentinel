import StorageOutlined from "@mui/icons-material/StorageOutlined";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { EMPTY_STATE_SX } from "@/components/features/Projects/constants";
import { FindingGrid } from "@/components/features/Projects/FindingGrid";
import { buildRuntimeFilterFields } from "@/components/features/Projects/filters";
import { RuntimeRow } from "@/components/features/Projects/RuntimesTab/_components/RuntimeRow";
import {
  buildRuntimeColumns,
  comparators,
  DEFAULT_SORT,
  searchableValues,
} from "@/components/features/Projects/RuntimesTab/helpers";
import type { Props } from "@/components/features/Projects/RuntimesTab/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { Runtime } from "@/domains/projects/types";
import { useGridControls } from "@/hooks/useGridControls";
import { useLanguage } from "@/hooks/useLanguage";

export const RuntimesTab: React.FC<Props> = ({ runtimes }) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();

  const fields = useMemo(() => buildRuntimeFilterFields(t), [t]);

  const controls = useGridControls<Runtime>({
    rows: runtimes,
    searchableValues,
    fields,
    comparators,
    defaultSort: DEFAULT_SORT,
  });

  if (runtimes.length === 0) {
    return (
      <EmptyState
        icon={StorageOutlined}
        title={t("tech_health.empty.no_runtimes_title")}
        subtitle={t("tech_health.empty.no_runtimes_subtitle")}
        sx={EMPTY_STATE_SX}
      />
    );
  }

  return (
    <FindingGrid<Runtime>
      controls={controls}
      fields={fields}
      columns={buildRuntimeColumns(t)}
      getRowId={(runtime) => runtime.id}
      countKey="tech_health.count.runtimes"
      renderRow={(runtime, index) => (
        <RuntimeRow
          key={runtime.id}
          runtime={runtime}
          index={index}
          locale={culture}
        />
      )}
    />
  );
};
