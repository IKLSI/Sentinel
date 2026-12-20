import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  CI_INTEGRATION,
  ECOSYSTEMS,
  LANDING_WRAP_SX,
} from "@/components/features/Landing/constants";
import { ECOSYSTEM_LOGO_URLS } from "@/components/features/Landing/ecosystemLogos";
import { LOGO_NAMES } from "@/components/routes/External/Landing/_components/EcosystemLogos/constants";

export const EcosystemLogos: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Box
      sx={{ ...LANDING_WRAP_SX, pt: "88px", pb: "40px", textAlign: "center" }}
    >
      <Box
        component="p"
        sx={{ m: 0, mb: "28px", fontSize: "15px", color: "var(--ink-3)" }}
      >
        {t("landing.ecosystems.title", {
          count: ECOSYSTEMS.length,
          ci: CI_INTEGRATION,
        })}
      </Box>
      <Box
        component="ul"
        sx={{
          listStyle: "none",
          m: 0,
          mx: "auto",
          p: 0,
          maxWidth: 980,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "18px 36px",
          "@media (min-width:1000px)": {
            display: "grid",
            gridTemplateColumns: "repeat(7, auto)",
            gap: "22px 44px",
          },
        }}
      >
        {LOGO_NAMES.map((name) => (
          <Box
            component="li"
            key={name}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "14px",
              fontWeight: 500,
              color: "var(--ink-2)",
              transition: "color .2s",
              "&:hover": { color: "var(--ink)" },
              "&:hover > span": { opacity: 0.9 },
            }}
          >
            <Box
              component="span"
              aria-hidden
              sx={{
                flexShrink: 0,
                width: 20,
                height: 20,
                background: "var(--ink)",
                mask: `url("${ECOSYSTEM_LOGO_URLS[name]}") center / contain no-repeat`,
                opacity: 0.55,
                transition: "opacity .2s",
              }}
            />
            {name}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
