import { useEffect } from "react";
import { useI18n } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";

export function useQueryErrorSnackbar(failed: boolean, messageKey: string) {
  const { t } = useI18n();
  const { popSnackbar } = useSnackbar();

  useEffect(() => {
    if (failed) popSnackbar(t(messageKey), "error");
  }, [failed, messageKey, popSnackbar, t]);
}
