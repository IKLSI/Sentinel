import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useScanProjectMutation } from "@/domains/projects/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const useRescanProject = (projectId: string, projectName: string) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const onScanError = useApiErrorSnackbar("projects.toast.scan_start_error");
  const { mutate: scanProject, isPending } = useScanProjectMutation();

  const rescan = useCallback(
    () =>
      scanProject(
        { id: projectId },
        {
          onSuccess: () =>
            popSnackbar(
              t("projects.toast.scan_started", { name: projectName }),
              "info",
            ),
          onError: onScanError,
        },
      ),
    [scanProject, projectId, projectName, popSnackbar, t, onScanError],
  );

  return { rescan, rescanning: isPending };
};
