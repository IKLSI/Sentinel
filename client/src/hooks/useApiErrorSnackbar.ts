import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useApiError } from "@/hooks/useApiError";

export function useApiErrorSnackbar(fallbackKey: string) {
  const { t } = useTranslation();
  const apiError = useApiError();
  const { popSnackbar } = useSnackbar();

  return useCallback(
    (err: unknown) => {
      popSnackbar(apiError(err, t(fallbackKey)), "error");
    },
    [apiError, popSnackbar, t, fallbackKey],
  );
}
