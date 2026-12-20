import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  GRADE_LABEL_SX,
  GRADE_RING_SIZE,
  NO_GRADE_SYMBOL,
  SAMPLE_GRADE_SCORES,
} from "@/components/routes/Dev/StyleGuide/_components/BadgesSection/constants";
import { GradeRing } from "@/components/ui/common/GradeRing";
import { gradeToneOf, NO_GRADE_TONE } from "@/constants/grades";
import { HealthGrade } from "@/enums";

const CAPTION_SX = {
  fontSize: "12px",
  fontWeight: 500,
  color: "var(--text-secondary)",
  textAlign: "center",
  whiteSpace: "nowrap",
} as const;

const ITEM_SX = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: "8px",
  minWidth: "64px",
} as const;

export const GradeScale: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: "none",
        display: "flex",
        flexWrap: "wrap",
        gap: "20px 24px",
      }}
    >
      {Object.values(HealthGrade).map((grade) => {
        const tone = gradeToneOf(grade);

        return (
          <Box component="li" key={grade} sx={ITEM_SX}>
            <GradeRing
              size={GRADE_RING_SIZE}
              value={SAMPLE_GRADE_SCORES[grade]}
              color={tone.color}
              labelSx={GRADE_LABEL_SX}
            >
              {grade}
            </GradeRing>
            <Box sx={CAPTION_SX}>{t(`projects.grade.${grade}.label`)}</Box>
          </Box>
        );
      })}
      <Box component="li" sx={ITEM_SX}>
        <GradeRing
          size={GRADE_RING_SIZE}
          value={null}
          showTrack={false}
          color={NO_GRADE_TONE.color}
          labelSx={GRADE_LABEL_SX}
        >
          {NO_GRADE_SYMBOL}
        </GradeRing>
        <Box sx={CAPTION_SX}>{t("projects.grade.NONE.label")}</Box>
      </Box>
    </Box>
  );
};
