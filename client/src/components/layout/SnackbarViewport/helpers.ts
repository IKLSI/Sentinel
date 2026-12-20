import { SnackbarSeverity } from "@/enums";

export const isUrgent = (severity: SnackbarSeverity) =>
  severity === SnackbarSeverity.Error || severity === SnackbarSeverity.Warning;
