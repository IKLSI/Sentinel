import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { DeliverableAlertPreview } from "@/components/routes/External/Landing/_components/DeliverableAlertPreview";
import { DeliverableCard } from "@/components/routes/External/Landing/_components/DeliverableCard";
import { DeliverableReportPreview } from "@/components/routes/External/Landing/_components/DeliverableReportPreview";
import { DeliverableSbomPreview } from "@/components/routes/External/Landing/_components/DeliverableSbomPreview";
import { TITLE_ID } from "@/components/routes/External/Landing/_components/Deliverables/constants";
import { DeliverableTicketPreview } from "@/components/routes/External/Landing/_components/DeliverableTicketPreview";
import { LandingSection } from "@/components/routes/External/Landing/_components/LandingSection";
import { SectionIntro } from "@/components/routes/External/Landing/_components/SectionIntro";

export const Deliverables: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LandingSection labelledBy={TITLE_ID}>
      <SectionIntro
        titleId={TITLE_ID}
        title={t("landing.deliverables.title")}
        description={t("landing.deliverables.subtitle")}
      />
      <Box
        sx={{
          display: "grid",
          gap: "28px",
          gridTemplateColumns: "1fr",
          "@media (min-width:860px)": {
            gridTemplateColumns: "repeat(3, 1fr)",
          },
        }}
      >
        <DeliverableCard
          title={t("landing.deliverables.alert.title")}
          description={t("landing.deliverables.alert.desc")}
        >
          <DeliverableAlertPreview />
        </DeliverableCard>

        <DeliverableCard
          title={t("landing.deliverables.ticket.title")}
          description={t("landing.deliverables.ticket.desc")}
        >
          <DeliverableTicketPreview />
        </DeliverableCard>

        <DeliverableCard
          title={t("landing.deliverables.proof.title")}
          description={t("landing.deliverables.proof.desc")}
        >
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "10px",
            }}
          >
            <DeliverableReportPreview />
            <DeliverableSbomPreview />
          </Box>
        </DeliverableCard>
      </Box>
    </LandingSection>
  );
};
