import type React from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useT } from "@/contexts/I18nContext";
import {
  GRADE_VISUAL,
  type SectionKey,
} from "@/features/projects/pages/ProjectsPage/helpers";

const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  gap: "2px",
  p: "3px",
  borderRadius: "10px",
  background: "var(--s2)",
  boxShadow: "inset 0 0 0 1px var(--border)",
  overflowX: "auto",
  scrollbarWidth: "none",
} as const;

const OPTION_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  height: "28px",
  px: "11px",
  borderRadius: "8px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--muted2)",
  whiteSpace: "nowrap",
  transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
  "&:hover": { color: "var(--text)" },
  "&[aria-pressed='true']": {
    background: "var(--s1)",
    color: "var(--text)",
    boxShadow:
      "0 1px 3px color-mix(in srgb, var(--text) 10%, transparent), 0 0 0 1px var(--border)",
  },
  "&:focus-visible": {
    outline: "2px solid var(--accent)",
    outlineOffset: "1px",
  },
} as const;

const COUNT_SX = {
  minWidth: 18,
  height: 18,
  px: "5px",
  display: "grid",
  placeItems: "center",
  borderRadius: "6px",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--muted2)",
  background: "color-mix(in srgb, var(--muted) 14%, transparent)",
  fontVariantNumeric: "tabular-nums",
} as const;

const gradeOptionSx = (tone: string) =>
  ({
    ...OPTION_SX,
    "& .grade-count": {
      color: tone,
      background: `color-mix(in srgb, ${tone} 13%, transparent)`,
    },
    "&:hover": { color: tone },
    "&[aria-pressed='true']": {
      color: tone,
      background: `color-mix(in srgb, ${tone} 10%, var(--s1))`,
      boxShadow: `0 0 0 1px color-mix(in srgb, ${tone} 30%, transparent), 0 1px 3px color-mix(in srgb, ${tone} 18%, transparent)`,
    },
  }) as const;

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
    <Box role="group" aria-label={t("projects.filter.label")} sx={ROOT_SX}>
      <ButtonBase
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        sx={OPTION_SX}
      >
        {t("projects.filter.all")}
        <Box component="span" sx={COUNT_SX}>
          {total}
        </Box>
      </ButtonBase>
      {grades.map((grade) => (
        <ButtonBase
          key={grade}
          aria-pressed={value === grade}
          onClick={() => onChange(value === grade ? null : grade)}
          sx={gradeOptionSx(GRADE_VISUAL[grade].iconColor)}
        >
          {t(`projects.grade.${grade}.label`)}
          <Box component="span" className="grade-count" sx={COUNT_SX}>
            {counts[grade]}
          </Box>
        </ButtonBase>
      ))}
    </Box>
  );
};
