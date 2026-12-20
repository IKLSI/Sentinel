import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { SnackbarSeverity } from "@/enums";

const DEFAULT_ERROR_KEY = "common.copy_error";

interface CopyToClipboardOptions {
  resetMs?: number;
  errorKey?: string;
}

const writeToClipboard = async (text: string, html?: string) => {
  if (html && typeof ClipboardItem !== "undefined") {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([text], { type: "text/plain" }),
      }),
    ]);
    return;
  }
  await navigator.clipboard.writeText(text);
};

export const useCopyToClipboard = ({
  resetMs,
  errorKey = DEFAULT_ERROR_KEY,
}: CopyToClipboardOptions = {}) => {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied || resetMs === undefined) return;
    const timer = setTimeout(() => setCopied(false), resetMs);
    return () => clearTimeout(timer);
  }, [copied, resetMs]);

  const copy = useCallback(
    async (text: string, html?: string) => {
      try {
        await writeToClipboard(text, html);
        setCopied(true);
        return true;
      } catch {
        popSnackbar(t(errorKey), SnackbarSeverity.Error);
        return false;
      }
    },
    [errorKey, popSnackbar, t],
  );

  const reset = useCallback(() => setCopied(false), []);

  return { copy, copied, reset };
};
