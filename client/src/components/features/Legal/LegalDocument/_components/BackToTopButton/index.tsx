import KeyboardArrowUpOutlined from "@mui/icons-material/KeyboardArrowUpOutlined";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import type React from "react";
import { useTranslation } from "react-i18next";
import { SCROLLED_THRESHOLD } from "@/components/features/Legal/LegalDocument/_components/BackToTopButton/constants";
import { useReadingProgress } from "@/hooks/useReadingProgress";

export const BackToTopButton: React.FC = () => {
  const { t } = useTranslation();
  const { scrolled } = useReadingProgress(SCROLLED_THRESHOLD);

  return (
    <Tooltip title={t("legal.shell.back_to_top")} arrow placement="left">
      <IconButton
        type="button"
        className="legal-no-print"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        sx={{
          position: "fixed",
          right: { xs: "16px", md: "28px" },
          bottom: { xs: "16px", md: "28px" },
          zIndex: 25,
          p: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          border: "1px solid var(--border)",
          background: "color-mix(in srgb, var(--s1) 88%, transparent)",
          backdropFilter: "blur(10px)",
          boxShadow: "var(--sh-2)",
          color: "var(--muted2)",
          cursor: "pointer",
          opacity: scrolled ? 1 : 0,
          pointerEvents: scrolled ? "auto" : "none",
          transform: scrolled ? "translateY(0)" : "translateY(8px)",
          transition: "opacity 0.2s, transform 0.2s, color 0.15s",
          "&:hover": { color: "var(--accent)" },
        }}
      >
        <KeyboardArrowUpOutlined sx={{ fontSize: 20 }} />
      </IconButton>
    </Tooltip>
  );
};
