import { useCallback } from "react";
import { useI18n } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useApiError } from "@/hooks/useApiError";

export function useApiErrorSnackbar(fallbackKey: string) {
  const { t } = useI18n();
  const apiError = useApiError();
  const { popSnackbar } = useSnackbar();

  return useCallback(
    (err: unknown) => {
      popSnackbar(apiError(err, t(fallbackKey)), "error");
    },
    [apiError, popSnackbar, t, fallbackKey],
  );
}
