import type { FieldErrors } from "react-hook-form";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";

export const useWarnFirstError = () => {
  const { popSnackbar } = useSnackbar();
  const t = useT();
  return (errors: FieldErrors) => {
    const message = Object.values(errors)[0]?.message;
    if (typeof message === "string") popSnackbar(t(message), "warning");
  };
};
