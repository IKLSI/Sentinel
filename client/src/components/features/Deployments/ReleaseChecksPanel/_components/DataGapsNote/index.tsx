import InfoOutlined from "@mui/icons-material/InfoOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/features/Deployments/ReleaseChecksPanel/_components/DataGapsNote/types";
import { InfoTooltip } from "@/components/ui/common/InfoTooltip";

export const DataGapsNote: React.FC<Props> = ({ gaps }) => {
  const { t } = useTranslation();

  return (
    <InfoTooltip
      placement="top"
      title={gaps
        .map((gap) => t(`deployments.checks.gap.${gap}.detail`))
        .join(" ")}
    >
      <Box
        tabIndex={0}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          px: "20px",
          py: "12px",
          borderTop: "1px solid var(--border)",
          fontSize: "12px",
          color: "var(--muted)",
        }}
      >
        <InfoOutlined sx={{ fontSize: 14 }} />
        {gaps
          .map((gap) => t(`deployments.checks.gap.${gap}.title`))
          .join(" · ")}
      </Box>
    </InfoTooltip>
  );
};
