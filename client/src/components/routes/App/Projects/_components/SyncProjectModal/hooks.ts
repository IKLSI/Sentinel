import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useImportProjectsMutation } from "@/domains/projects/mutations";
import type { AvailableRepo } from "@/domains/projects/types";
import type { ScanFrequency } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const useRepoSelection = (visibleUrls: string[]) => {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const toggle = useCallback(
    (url: string) =>
      setSelected((prev) => {
        const next = new Set(prev);
        if (next.has(url)) next.delete(url);
        else next.add(url);
        return next;
      }),
    [],
  );

  const selectAll = () => {
    const allVisibleSelected = visibleUrls.every((url) => selected.has(url));
    if (!allVisibleSelected) {
      setSelected((previous) => new Set([...previous, ...visibleUrls]));
      return;
    }
    const visibleUrlSet = new Set(visibleUrls);
    setSelected(
      (previous) =>
        new Set([...previous].filter((url) => !visibleUrlSet.has(url))),
    );
  };

  return { selected, toggle, selectAll };
};

export const useImportRepos = (onImported: () => void) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const onImportError = useApiErrorSnackbar("projects.toast.import_error");
  const importProjectsMutation = useImportProjectsMutation();

  const importRepos = async (
    toImport: AvailableRepo[],
    scanFrequency: ScanFrequency,
  ) => {
    try {
      await importProjectsMutation.mutateAsync({
        data: {
          projects: toImport.map((r) => ({
            name: r.name,
            repositoryUrl: r.url,
            scanFrequency,
          })),
        },
      });
      popSnackbar(
        t("projects.toast.import_success", { count: toImport.length }),
        "success",
      );
      onImported();
    } catch (err) {
      onImportError(err);
    }
  };

  return { importRepos, importing: importProjectsMutation.isPending };
};
