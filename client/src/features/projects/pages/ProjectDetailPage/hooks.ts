import { useCallback } from "react";
import { useT } from "@/contexts/I18nContext";
import { useScanProjectMutation } from "@/domains/projects/mutations";
import { useApiErrorToast } from "@/hooks/useApiErrorToast";
import { useToast } from "@/hooks/useToast";

export const useRescanProject = (projectId: string, projectName: string) => {
  const t = useT();
  const { showToast } = useToast();
  const onScanError = useApiErrorToast("projects.toast.scan_start_error");
  const { mutate: scanProject, isPending } = useScanProjectMutation();

  const rescan = useCallback(
    () =>
      scanProject(
        { id: projectId },
        {
          onSuccess: () =>
            showToast(
              t("projects.toast.scan_started", { name: projectName }),
              "info",
            ),
          onError: onScanError,
        },
      ),
    [scanProject, projectId, projectName, showToast, t, onScanError],
  );

  return { rescan, rescanning: isPending };
};
