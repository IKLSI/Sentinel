import InfoOutlined from "@mui/icons-material/InfoOutlined";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import { InfoTooltip } from "@/components/ui/common/InfoTooltip";
import { useT } from "@/contexts/I18nContext";

const ANALYSIS_TOPICS = [
  "dependencies",
  "migrations",
  "configuration",
  "runtimes",
  "notes",
] as const;

export const AnalysisInfo: React.FC = () => {
  const t = useT();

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
