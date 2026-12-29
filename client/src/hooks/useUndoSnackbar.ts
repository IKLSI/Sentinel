import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { SnackbarActionKind, SnackbarSeverity } from "@/enums";

interface UndoSnackbarOptions {
  severity?: SnackbarSeverity;
  onExpire?: () => Promise<void>;
}

export function useUndoSnackbar() {
  const { t } = useTranslation();
  const { popSnackbar } = useSnackbar();

  return useCallback(
    (
      message: string,
      undo: () => void,
      {
        severity = SnackbarSeverity.Success,
        onExpire,
      }: UndoSnackbarOptions = {},
    ) =>
      popSnackbar(message, severity, {
        label: t("common.undo"),
        kind: SnackbarActionKind.Undo,
        onClick: undo,
        onExpire,
      }),
    [popSnackbar, t],
  );
}
