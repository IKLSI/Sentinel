import { useCallback } from "react";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { SnackbarActionKind, SnackbarSeverity } from "@/enums";

interface UndoSnackbarOptions {
  severity?: SnackbarSeverity;
  onExpire?: () => void;
}

export function useUndoSnackbar() {
  const t = useT();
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
