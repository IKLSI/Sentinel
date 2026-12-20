import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import { Link } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import { LEGAL_DOCUMENTS } from "@/components/features/Legal/constants";
import {
  BASE_SX,
  TONES,
} from "@/components/features/Legal/LegalLinks/constants";
import type { Props } from "@/components/features/Legal/LegalLinks/types";

export const LegalLinks: React.FC<Props> = ({ tone, sx }) => {
  const { t } = useTranslation();
  const palette = TONES[tone];
  const labelSx = {
    fontSize: palette.fontSize,
    color: palette.color,
    textDecoration: "none",
    transition: "color 0.15s",
    "&:hover": { color: palette.hover, textDecoration: "none" },
  };
  const rootSx = [
    BASE_SX,
    ...(Array.isArray(sx) ? sx : [sx]),
  ] as SxProps<Theme>;

  return (
    <Box component="nav" sx={rootSx}>
      {LEGAL_DOCUMENTS.map((document, index) => (
        <Box
          key={document.id}
          sx={{ display: "flex", alignItems: "center", gap: "8px" }}
        >
          {index > 0 && (
            <Box
              sx={{
                width: "2px",
                height: "2px",
                borderRadius: "50%",
                background: palette.dot,
              }}
            />
          )}
          {tone === "app" ? (
            <Box
              component="a"
              href={document.to}
              target="_blank"
              rel="noopener noreferrer"
              sx={labelSx}
            >
              {t(document.labelKey)}
            </Box>
          ) : (
            <Link to={document.to} style={{ textDecoration: "none" }}>
              <Box sx={labelSx}>{t(document.labelKey)}</Box>
            </Link>
          )}
        </Box>
      ))}
    </Box>
  );
};
