import type { SnackbarActionKind, SnackbarSeverity } from "@/enums";

export interface SnackbarAction {
  label: string;
  onClick: () => void;
  kind?: SnackbarActionKind;
  onExpire?: () => void;
}

export interface SnackbarState {
  id: number;
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
  action?: SnackbarAction;
}

export interface SnackbarContextValue {
  popSnackbar: (
    message: string,
    severity?: SnackbarSeverity,
    action?: SnackbarAction,
  ) => void;
  closeSnackbar: () => void;
}
