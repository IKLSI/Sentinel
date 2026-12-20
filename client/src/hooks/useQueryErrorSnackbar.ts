import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";

export function useQueryErrorSnackbar(failed: boolean, messageKey: string) {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();

  useEffect(() => {
    if (failed) popSnackbar(t(messageKey), "error");
  }, [failed, messageKey, popSnackbar, t]);
}
