import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { STATUS_GROUPS } from "@/components/routes/Dev/StyleGuide/_components/BadgesSection/constants";
import { GradeScale } from "@/components/routes/Dev/StyleGuide/_components/GradeScale";
import { LabelledRow } from "@/components/routes/Dev/StyleGuide/_components/LabelledRow";
import { Specimen } from "@/components/routes/Dev/StyleGuide/_components/Specimen";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { PRIORITY_TONES } from "@/constants/severities";
import { PRIORITY_LABEL_KEYS } from "@/constants/tickets";
import { TicketPriority } from "@/enums";

export const BadgesSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <Specimen
        title={t("style_guide.badges.status")}
        note={t("style_guide.badges.status_note")}
        source="components/ui/common/StatusChip.tsx"
      >
        {STATUS_GROUPS.map((group) => (
          <LabelledRow key={group.labelKey} label={t(group.labelKey)}>
            {Object.entries(group.entries).map(([key, entry]) => (
              <StatusChip key={key} variant={entry.variant}>
                {t(entry.labelKey)}
              </StatusChip>
            ))}
          </LabelledRow>
        ))}
        <LabelledRow label={t("style_guide.badges.priority")}>
          {Object.values(TicketPriority).map((priority) => (
            <Box
              key={priority}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "12px",
                fontWeight: 600,
                color: PRIORITY_TONES[priority],
              }}
            >
              <Box
                aria-hidden
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "currentColor",
                }}
              />
              {t(PRIORITY_LABEL_KEYS[priority])}
            </Box>
          ))}
        </LabelledRow>
      </Specimen>

      <Specimen
        title={t("style_guide.badges.grade")}
        note={t("style_guide.badges.grade_note")}
        source="components/ui/common/GradeRing.tsx"
      >
        <GradeScale />
      </Specimen>
    </>
  );
};
