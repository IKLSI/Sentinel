import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import { useEffect, useRef } from "react";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useStartRemediationMutation } from "@/domains/projects/mutations";
import type { Remediation } from "@/domains/projects/types";
import { pluralKey } from "@/helpers/plural";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

const IN_PROGRESS_STATUSES = new Set<Remediation["status"]>([
  "Queued",
  "Running",
]);

const useMergeRequestOpenedSnackbar = (
  status: Remediation["status"] | undefined,
  mergeRequestUrl: string | null,
) => {
  const t = useT();
  const { popSnackbar } = useSnackbar();
  const previousStatus = useRef(status);

  useEffect(() => {
    const wasInProgress =
      previousStatus.current != null &&
      IN_PROGRESS_STATUSES.has(previousStatus.current);
    previousStatus.current = status;
    if (!wasInProgress || !mergeRequestUrl) return;
    popSnackbar(t("tech_health.remediation.opened"), "success", {
      label: t("common.view"),
      onClick: () =>
        window.open(mergeRequestUrl, "_blank", "noopener,noreferrer"),
    });
  }, [status, mergeRequestUrl, popSnackbar, t]);
};

const tooltipLinesSx = {
  display: "flex",
  flexDirection: "column",
  gap: "3px",
} as const;

interface Props {
  projectId: string;
  remediationAvailable: boolean;
  remediableVulnerabilities: number;
  includesMajorUpgrade: boolean;
  remediation: Remediation | null;
}

export const RemediateAllAction: React.FC<Props> = ({
  projectId,
  remediationAvailable,
  remediableVulnerabilities,
  includesMajorUpgrade,
  remediation,
}) => {
  const t = useT();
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
    <>
      {inProgress && (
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
      )}

      {canStart && (
        <AppTooltip
          title={
            <Box sx={tooltipLinesSx}>
              <span>
                {t("tech_health.remediation.fix_all_hint", {
                  count: remediableVulnerabilities,
                })}
              </span>
              {includesMajorUpgrade && (
                <span>{t("tech_health.remediation.major_warning")}</span>
              )}
            </Box>
          }
        >
          <Button
            variant="contained"
            color="primary"
            size="small"
            onClick={handleStart}
          >
            {startLabel()}
          </Button>
        </AppTooltip>
      )}
    </>
  );
};
