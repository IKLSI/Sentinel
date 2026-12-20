import InfoOutlined from "@mui/icons-material/InfoOutlined";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import { useTranslation } from "react-i18next";
import { InfoTooltip } from "@/components/ui/common/InfoTooltip";

const ANALYSIS_TOPICS = [
  "dependencies",
  "migrations",
  "configuration",
  "runtimes",
  "notes",
] as const;

export const AnalysisInfo: React.FC = () => {
  const { t } = useTranslation();

  return (
    <InfoTooltip
      placement="bottom-end"
      title={t("deployments.info.title")}
      items={ANALYSIS_TOPICS.map((topic) => t(`deployments.info.${topic}`))}
    >
      <IconButton size="small" aria-label={t("deployments.info.title")}>
        <InfoOutlined sx={{ fontSize: 18 }} />
      </IconButton>
    </InfoTooltip>
  );
};
