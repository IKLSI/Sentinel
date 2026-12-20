import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  SHOWCASE,
  SHOWCASE_REPORT_AXES,
} from "@/components/features/Landing/constants";
import { landingGradeColorOf } from "@/components/features/Landing/helpers";
import { PREVIEW_CARD_SX } from "@/components/routes/External/Landing/_components/Deliverables/constants";
import { formatShortDate } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

export const DeliverableReportPreview: React.FC = () => {
  const { t } = useTranslation();
  const { culture } = useLanguage();

  return (
    <Box sx={{ ...PREVIEW_CARD_SX, p: "14px 16px" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          pb: "10px",
          mb: "10px",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <Box
          component="span"
          sx={{
            width: 36,
            height: 36,
            borderRadius: "10px",
            display: "grid",
            placeItems: "center",
            color: "var(--on-dark)",
            fontWeight: 600,
            fontSize: "17px",
            background: landingGradeColorOf(SHOWCASE.stepGrade),
          }}
        >
          {SHOWCASE.stepGrade}
        </Box>
        <Box>
          <Box component="b" sx={{ display: "block", fontSize: "13.5px" }}>
            {t("landing.deliverables.report.title")}
          </Box>
          <Box
            component="span"
            sx={{ fontSize: "12px", color: "var(--ink-3)" }}
          >
            {t("landing.deliverables.report.meta", {
              project: SHOWCASE.customerPortal,
              date: formatShortDate(SHOWCASE.reportDate, culture),
            })}
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          display: "grid",
          gap: "6px",
          fontSize: "12px",
          color: "var(--ink-2)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {SHOWCASE_REPORT_AXES.map((axis) => (
          <Box
            key={axis.labelKey}
            sx={{
              display: "grid",
              gridTemplateColumns: "64px 1fr 22px",
              gap: "8px",
              alignItems: "center",
            }}
          >
            {t(axis.labelKey)}
            <Box
              component="i"
              sx={{
                height: 5,
                borderRadius: "5px",
                background: "var(--tint)",
                overflow: "hidden",
              }}
            >
              <Box
                component="span"
                sx={{
                  display: "block",
                  height: "100%",
                  width: `${axis.value}%`,
                  borderRadius: "5px",
                  background: "color" in axis ? axis.color : "var(--grade-a)",
                }}
              />
            </Box>
            {axis.value}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
