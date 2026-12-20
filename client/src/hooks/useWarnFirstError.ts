import type { FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";

export const useWarnFirstError = () => {
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  return (errors: FieldErrors) => {
    const message = Object.values(errors)[0]?.message;
    if (typeof message === "string") popSnackbar(t(message), "warning");
  };
};
