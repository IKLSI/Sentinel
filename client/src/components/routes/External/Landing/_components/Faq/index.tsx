import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  FAQ_ITEM_IDS,
  LANDING_SECTION_IDS,
} from "@/components/features/Landing/constants";
import { TITLE_ID } from "@/components/routes/External/Landing/_components/Faq/constants";
import { FaqItem } from "@/components/routes/External/Landing/_components/FaqItem";
import { LandingSection } from "@/components/routes/External/Landing/_components/LandingSection";
import { SectionIntro } from "@/components/routes/External/Landing/_components/SectionIntro";

export const Faq: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LandingSection id={LANDING_SECTION_IDS.faq} labelledBy={TITLE_ID}>
      <SectionIntro
        titleId={TITLE_ID}
        title={t("landing.faq.title")}
        spacing="40px"
      />
      <Box
        sx={{
          maxWidth: 800,
          width: "100%",
          mx: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "12px",
        }}
      >
        {FAQ_ITEM_IDS.map((id) => (
          <FaqItem
            key={id}
            question={t(`landing.faq.${id}.question`)}
            answer={t(`landing.faq.${id}.answer`)}
          />
        ))}
      </Box>
    </LandingSection>
  );
};
