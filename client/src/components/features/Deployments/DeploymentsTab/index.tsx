import CloudOffOutlined from "@mui/icons-material/CloudOffOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import RocketLaunchOutlined from "@mui/icons-material/RocketLaunchOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useTranslation } from "react-i18next";
import { DeploymentSkeleton } from "@/components/features/Deployments/DeploymentSkeleton";
import type { Props } from "@/components/features/Deployments/DeploymentsTab/types";
import { useDeploymentSelection } from "@/components/features/Deployments/hooks";
import { ReleaseHeader } from "@/components/features/Deployments/ReleaseHeader";
import { ReleaseReview } from "@/components/features/Deployments/ReleaseReview";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { useApiError } from "@/hooks/useApiError";

const CENTERED_SX = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
} as const;

export const DeploymentsTab: React.FC<Props> = ({ projectId }) => {
  const { t } = useTranslation();
  const apiError = useApiError();
  const { base, head, refsQuery, comparisonQuery, compare } =
    useDeploymentSelection(projectId);
  const comparison = comparisonQuery.data;

  const renderContent = () => {
    if (refsQuery.data && !refsQuery.data.available)
      return (
        <Box sx={CENTERED_SX}>
          <EmptyState
            icon={CloudOffOutlined}
            tone="danger"
            title={t("deployments.empty.unavailable_title")}
            subtitle={t("deployments.empty.unavailable_subtitle")}
          />
        </Box>
      );

    if (comparisonQuery.isError)
      return (
        <Box sx={CENTERED_SX}>
          <EmptyState
            icon={ErrorOutlineOutlined}
            tone="danger"
            title={t("deployments.empty.error_title")}
            subtitle={apiError(
              comparisonQuery.error,
              t("deployments.empty.error_subtitle"),
            )}
            action={
              <Button
                variant="contained"
                size="small"
                onClick={() => void comparisonQuery.refetch()}
                disabled={comparisonQuery.isFetching}
              >
                {t("common.retry")}
              </Button>
            }
          />
        </Box>
      );

    if (refsQuery.isLoading || comparisonQuery.isLoading)
      return <DeploymentSkeleton />;

    if (!comparison)
      return (
        <Box sx={CENTERED_SX}>
          <EmptyState
            icon={RocketLaunchOutlined}
            title={t("deployments.empty.pick_title")}
            subtitle={t("deployments.empty.pick_subtitle")}
          />
        </Box>
      );

    return <ReleaseReview comparison={comparison} />;
  };

  return (
    <Box
      sx={{
        flex: "1 1 auto",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        overflowX: "hidden",
      }}
    >
      <ReleaseHeader
        refs={refsQuery.data}
        base={base}
        head={head}
        comparison={comparisonQuery.isError ? undefined : comparison}
        onCompare={compare}
      />
      <Box sx={{ flex: "1 0 auto", display: "flex", flexDirection: "column" }}>
        {renderContent()}
      </Box>
    </Box>
  );
};
