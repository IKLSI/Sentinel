import type React from "react";
import {
  GRADE_VISUAL,
  type SectionKey,
} from "@/components/features/Projects/projectSections";
import { SegmentedFilter } from "@/components/ui/common/SegmentedFilter";
import { useT } from "@/contexts/I18nContext";

const ALL_GRADES = "all";

interface Props {
  grades: SectionKey[];
  counts: Record<SectionKey, number>;
  total: number;
  value: SectionKey | null;
  onChange: (grade: SectionKey | null) => void;
}

export const GradeFilter: React.FC<Props> = ({
  grades,
  counts,
  total,
  value,
  onChange,
}) => {
  const t = useT();

  return (
    <SegmentedFilter<SectionKey | typeof ALL_GRADES>
      label={t("projects.filter.label")}
      value={value ?? ALL_GRADES}
      onChange={(key) =>
        onChange(key === ALL_GRADES || key === value ? null : key)
      }
      options={[
        { key: ALL_GRADES, label: t("projects.filter.all"), count: total },
        ...grades.map((grade) => ({
          key: grade,
          label: t(`projects.grade.${grade}.label`),
          count: counts[grade],
          tone: GRADE_VISUAL[grade].iconColor,
        })),
      ]}
    />
  );
};
