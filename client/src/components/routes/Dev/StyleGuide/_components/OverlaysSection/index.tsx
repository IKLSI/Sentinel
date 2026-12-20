import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useTranslation } from "react-i18next";
import { LabelledRow } from "@/components/routes/Dev/StyleGuide/_components/LabelledRow";
import { ModalTriggers } from "@/components/routes/Dev/StyleGuide/_components/ModalTriggers";
import {
  TOOLTIP_PLACEMENTS,
  TRUNCATED_SAMPLE,
} from "@/components/routes/Dev/StyleGuide/_components/OverlaysSection/constants";
import { SnackbarTriggers } from "@/components/routes/Dev/StyleGuide/_components/SnackbarTriggers";
import { Specimen } from "@/components/routes/Dev/StyleGuide/_components/Specimen";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";

const TRUNCATION_WIDTH = 200;

export const OverlaysSection: React.FC = () => {
  const { t } = useTranslation();

  return (
    <>
      <Specimen
        title={t("style_guide.overlays.tooltip")}
        note={t("style_guide.overlays.tooltip_note")}
        source="components/ui/common/AppTooltip.tsx"
      >
        <LabelledRow label={t("style_guide.overlays.placements")}>
          {TOOLTIP_PLACEMENTS.map(({ placement, labelKey }) => (
            <AppTooltip
              key={placement}
              title={t("projects.action.scan")}
              placement={placement}
            >
              <Button variant="outlined" size="small">
                {t(labelKey)}
              </Button>
            </AppTooltip>
          ))}
        </LabelledRow>
        <LabelledRow label={t("style_guide.overlays.truncated")}>
          <Box sx={{ width: TRUNCATION_WIDTH }}>
            <TruncatedText text={TRUNCATED_SAMPLE} fontSize="13px" strong />
          </Box>
        </LabelledRow>
      </Specimen>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "repeat(2, minmax(0, 1fr))",
          },
          gap: "20px",
        }}
      >
        <Specimen
          title={t("style_guide.overlays.modals")}
          note={t("style_guide.overlays.modals_note")}
        >
          <ModalTriggers />
        </Specimen>
        <Specimen
          title={t("style_guide.overlays.toasts")}
          note={t("style_guide.overlays.toasts_note")}
        >
          <SnackbarTriggers />
        </Specimen>
      </Box>
    </>
  );
};
