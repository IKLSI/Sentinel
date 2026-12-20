import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  releaseCheckSteps,
  releaseDataGaps,
} from "@/components/features/Deployments/helpers";
import { CheckStep } from "@/components/features/Deployments/ReleaseChecksPanel/_components/CheckStep";
import { DataGapsNote } from "@/components/features/Deployments/ReleaseChecksPanel/_components/DataGapsNote";
import type { Props } from "@/components/features/Deployments/ReleaseChecksPanel/types";
import { SectionCard } from "@/components/features/Deployments/SectionCard";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";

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
