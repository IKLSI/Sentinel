import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  buildFilterFields,
  INITIAL_FILTER,
} from "@/components/routes/Dev/StyleGuide/_components/FieldsSection/constants";
import { TICKET_FILTER_PREFIX } from "@/components/routes/Dev/StyleGuide/_components/FilterBuilderDemo/constants";
import { FilterBuilder } from "@/components/ui/forms/FilterBuilder";
import { buildFilterLabels } from "@/components/ui/forms/FilterBuilder/labels";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";

export const FilterBuilderDemo: React.FC = () => {
  const { t } = useTranslation();
  const [criterion, setCriterion] = useState<FilterCriterion | null>(
    INITIAL_FILTER,
  );
  const fields = useMemo(() => buildFilterFields(t), [t]);
  const labels = useMemo(() => buildFilterLabels(t, TICKET_FILTER_PREFIX), [t]);

  return (
    <FilterBuilder
      fields={fields}
      value={criterion}
      onChange={setCriterion}
      labels={labels}
    />
  );
};
