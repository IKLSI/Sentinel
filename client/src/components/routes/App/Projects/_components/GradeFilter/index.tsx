import type React from "react";
import { useTranslation } from "react-i18next";
import {
  GRADE_VISUAL,
  type SectionKey,
} from "@/components/features/Projects/projectSections";
import { ALL_GRADES } from "@/components/routes/App/Projects/_components/GradeFilter/constants";
import type { Props } from "@/components/routes/App/Projects/_components/GradeFilter/types";
import { SegmentedFilter } from "@/components/ui/common/SegmentedFilter";

export const GradeFilter: React.FC<Props> = ({
  grades,
  counts,
  total,
  value,
  onChange,
}) => {
  const { t } = useTranslation();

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
