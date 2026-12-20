import InfoOutlined from "@mui/icons-material/InfoOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  CHECK_SEVERITY_TONES,
  VERDICT_STYLES,
} from "@/components/features/Deployments/constants";
import {
  releaseCheckSteps,
  releaseDataGaps,
} from "@/components/features/Deployments/helpers";
import type { Props } from "@/components/features/Deployments/ReleaseChecksPanel/types";
import { SectionCard } from "@/components/features/Deployments/SectionCard";
import type {
  ReleaseCheckBlock,
  ReleaseCheckStep,
} from "@/components/features/Deployments/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { InfoTooltip } from "@/components/ui/common/InfoTooltip";
import { ReleaseItemSeverity } from "@/enums";

const CheckBlock: React.FC<{ block: ReleaseCheckBlock }> = ({ block }) => (
  <Box
    component="li"
    sx={{
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "2px 24px",
      px: "20px",
      py: "9px",
      borderTop: "1px solid color-mix(in srgb, var(--border) 60%, transparent)",
    }}
  >
    <Box sx={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
      {block.heading}
    </Box>
    {block.entries.length > 0 && (
      <Box
        sx={{
          minWidth: 0,
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--muted2)",
          textAlign: "right",
          overflowWrap: "anywhere",
        }}
      >
        {block.entries.map((entry) => entry.text).join(" · ")}
      </Box>
    )}
  </Box>
);

const CheckStep: React.FC<{ step: ReleaseCheckStep }> = ({ step }) => {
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

const DataGapsNote: React.FC<{ gaps: string[] }> = ({ gaps }) => {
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

export const ReleaseChecksPanel: React.FC<Props> = ({ comparison }) => {
  const { t } = useTranslation();
  const steps = releaseCheckSteps(comparison, t);
  const gaps = releaseDataGaps(comparison);

  return (
    <SectionCard title={t("deployments.checks.title")}>
      {steps.length === 0 ? (
        <EmptyState
          icon={TaskAltOutlined}
          title={t("deployments.checks.empty_title")}
          subtitle={t("deployments.checks.empty_subtitle")}
        />
      ) : (
        steps.map((step) => <CheckStep key={step.id} step={step} />)
      )}
      {gaps.length > 0 && <DataGapsNote gaps={gaps} />}
    </SectionCard>
  );
};
