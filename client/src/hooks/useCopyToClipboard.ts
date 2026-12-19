import { useCallback, useEffect, useState } from "react";
import { useT } from "@/contexts/I18nContext";
import { ToastSeverity } from "@/enums";
import { useToast } from "@/hooks/useToast";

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
  const t = useT();
  const { showToast } = useToast();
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
        showToast(t(errorKey), ToastSeverity.Error);
        return false;
      }
    },
    [errorKey, showToast, t],
  );

  const reset = useCallback(() => setCopied(false), []);

  return { copy, copied, reset };
};
