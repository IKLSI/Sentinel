import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  CHECK_SEVERITY_TONES,
  VERDICT_STYLES,
} from "@/components/features/Deployments/constants";
import { CheckBlock } from "@/components/features/Deployments/ReleaseChecksPanel/_components/CheckBlock";
import type { Props } from "@/components/features/Deployments/ReleaseChecksPanel/_components/CheckStep/types";
import { ReleaseItemSeverity } from "@/enums";

export const CheckStep: React.FC<Props> = ({ step }) => {
  const { t } = useTranslation();
  const tone = CHECK_SEVERITY_TONES[step.severity];
  const { Icon } =
    VERDICT_STYLES[
      step.severity === ReleaseItemSeverity.Blocking ? "Blocking" : "Warning"
    ];

  return (
    <Box component="section">
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          px: "20px",
          py: "8px",
          borderTop: "1px solid var(--border)",
          background: "var(--s2)",
        }}
      >
        <Icon sx={{ fontSize: 16, color: tone }} />
        <Box component="h4" sx={{ m: 0, fontSize: "13px", fontWeight: 700 }}>
          {t(`deployments.checks.step.${step.id}`)}
        </Box>
        <Box
          component="span"
          sx={{ ml: "auto", fontSize: "12px", color: "var(--muted)" }}
        >
          {step.summary}
        </Box>
      </Box>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        {step.blocks.map((block) => (
          <CheckBlock key={block.id} block={block} />
        ))}
      </Box>
    </Box>
  );
};
