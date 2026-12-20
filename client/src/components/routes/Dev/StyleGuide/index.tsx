import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { SentinelWordmark } from "@/components/layout/SentinelWordmark";
import { Section } from "@/components/routes/Dev/StyleGuide/_components/Section";
import { ThemeSwitch } from "@/components/routes/Dev/StyleGuide/_components/ThemeSwitch";
import {
  CENTERED_SX,
  SECTIONS,
} from "@/components/routes/Dev/StyleGuide/constants";

export const StyleGuidePage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)" }}
    >
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderBottom: "1px solid var(--border)",
          background: "color-mix(in srgb, var(--bg) 86%, transparent)",
          backdropFilter: "blur(10px)",
        }}
      >
        <Box
          sx={{
            ...CENTERED_SX,
            height: "56px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
          }}
        >
          <SentinelWordmark height={20} />
          <ThemeSwitch />
        </Box>
      </Box>

      <Box
        component="main"
        sx={{ ...CENTERED_SX, pt: { xs: "8px", md: "16px" }, pb: "96px" }}
      >
        {SECTIONS.map(({ id, key, Content }) => (
          <Section
            key={id}
            id={id}
            title={t(`style_guide.section.${key}`)}
            description={t(`style_guide.section.${key}_desc`)}
          >
            <Content />
          </Section>
        ))}
      </Box>
    </Box>
  );
};
