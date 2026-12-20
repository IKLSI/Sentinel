import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { extractApiErrorCode } from "@/helpers/apiError";

export const useApiError = () => {
  const { t } = useTranslation();

  return useCallback(
    (err: unknown, fallback: string): string => {
      const translation = extractApiErrorCode(err);

      if (!translation) return fallback;

      const message = t(translation.code, translation.params ?? {});

      return message === translation.code ? fallback : message;
    },
    [t],
  );
};
