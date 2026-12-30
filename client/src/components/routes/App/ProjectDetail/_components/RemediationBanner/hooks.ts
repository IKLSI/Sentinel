import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { IN_PROGRESS_STATUSES } from "@/components/routes/App/ProjectDetail/_components/RemediationBanner/constants";
import { useSnackbar } from "@/contexts/SnackbarContext";
import type { Remediation } from "@/domains/projects/types";

export const useMergeRequestOpenedSnackbar = (
  status: Remediation["status"] | undefined,
  mergeRequestUrl: string | null,
  openedMessage: string,
) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const previousStatus = useRef(status);

  useEffect(() => {
    const wasInProgress =
      previousStatus.current != null &&
      IN_PROGRESS_STATUSES.has(previousStatus.current);
    previousStatus.current = status;
    if (!wasInProgress || !mergeRequestUrl) return;
    popSnackbar(openedMessage, "success", {
      label: t("common.view"),
      onClick: () =>
        window.open(mergeRequestUrl, "_blank", "noopener,noreferrer"),
    });
  }, [status, mergeRequestUrl, openedMessage, popSnackbar, t]);
};
