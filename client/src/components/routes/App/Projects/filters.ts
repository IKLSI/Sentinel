import WorkspacePremiumOutlined from "@mui/icons-material/WorkspacePremiumOutlined";
import type { SectionKey } from "@/components/features/Projects/projectSections";
import { buildFilterLabels } from "@/components/ui/forms/FilterBuilder/labels";
import type {
  FilterBuilderLabels,
  FilterFieldDefinition,
} from "@/components/ui/forms/FilterBuilder/types";
import type { Translate } from "@/types/i18n";

const GRADE_FILTER_FIELD = "grade";

export const buildGradeFilterFields = (
  t: Translate,
  grades: SectionKey[],
  counts: Record<SectionKey, number>,
): FilterFieldDefinition[] => [
  {
    key: GRADE_FILTER_FIELD,
    label: t("projects.filter.label"),
    icon: WorkspacePremiumOutlined,
    options: grades.map((grade) => ({
      value: grade,
      label: t(`projects.grade.${grade}.label`),
      count: counts[grade],
    })),
  },
];

export const buildGradeFilterLabels = (t: Translate): FilterBuilderLabels =>
  buildFilterLabels(t, "projects.filter.");
