import AutoFixHighOutlined from "@mui/icons-material/AutoFixHighOutlined";
import WarningAmberRounded from "@mui/icons-material/WarningAmberRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  bannerHintSx,
  bannerIconSx,
  bannerSx,
  bannerTextSx,
  bannerTitleSx,
  IN_PROGRESS_STATUSES,
  majorWarningSx,
} from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction/constants";
import { useMergeRequestOpenedSnackbar } from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction/hooks";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction/types";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useStartRemediationMutation } from "@/domains/projects/mutations";
import { pluralKey } from "@/helpers/plural";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const RemediateAllAction: React.FC<Props> = ({
  projectId,
  remediationAvailable,
  remediableVulnerabilities,
  includesMajorUpgrade,
  remediation,
}) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const startMutation = useStartRemediationMutation();
  const onStartError = useApiErrorSnackbar("tech_health.remediation.error");

  const inProgress =
    startMutation.isPending ||
    (remediation != null && IN_PROGRESS_STATUSES.has(remediation.status));
  const failed = remediation?.status === "Failed";
  const mergeRequestOpened =
    remediation?.status === "Opened" && remediation.mergeRequestUrl != null;
  const mergeRequestUrl = mergeRequestOpened
    ? remediation.mergeRequestUrl
    : null;
  useMergeRequestOpenedSnackbar(remediation?.status, mergeRequestUrl);

  const canStart =
    remediationAvailable && remediableVulnerabilities > 0 && !inProgress;

  if (!inProgress && !canStart) return null;

  const handleStart = () =>
    startMutation.mutate(
      { id: projectId },
      {
        onSuccess: () =>
          popSnackbar(t("tech_health.remediation.started"), "success"),
        onError: onStartError,
      },
    );

  const startLabel = () => {
    if (failed) return t("tech_health.remediation.retry");
    if (mergeRequestOpened) return t("tech_health.remediation.update_mr");
    return t(
      pluralKey("tech_health.remediation.fix_all", remediableVulnerabilities),
      { count: remediableVulnerabilities },
    );
  };

  return (
    <Box sx={bannerSx}>
      <Box sx={bannerIconSx}>
        <AutoFixHighOutlined sx={{ fontSize: 18 }} />
      </Box>
      <Box sx={bannerTextSx}>
        <Box component="span" sx={bannerTitleSx}>
          {t(
            pluralKey(
              "tech_health.remediation.banner_title",
              remediableVulnerabilities,
            ),
            { count: remediableVulnerabilities },
          )}
        </Box>
        <Box component="span" sx={bannerHintSx}>
          {t("tech_health.remediation.fix_all_hint", {
            count: remediableVulnerabilities,
          })}
          {includesMajorUpgrade && (
            <Box component="span" sx={majorWarningSx}>
              <WarningAmberRounded sx={{ fontSize: 14 }} />
              {t("tech_health.remediation.major_warning")}
            </Box>
          )}
        </Box>
      </Box>
      {inProgress ? (
        <Button
          variant="contained"
          size="small"
          disabled
          startIcon={
            <CircularProgress size={13} thickness={5} color="inherit" />
          }
        >
          {t("tech_health.remediation.in_progress")}
        </Button>
      ) : (
        <Button
          variant="contained"
          color="primary"
          size="small"
          startIcon={<AutoFixHighOutlined />}
          onClick={handleStart}
        >
          {startLabel()}
        </Button>
      )}
    </Box>
  );
};
