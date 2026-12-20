import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { SnackbarActionKind, SnackbarSeverity } from "@/enums";

export const SNACKBAR_DURATION_MS = 4000;

export const SNACKBAR_WITH_ACTION_DURATION_MS = 7000;

export const COUNTDOWN_CLASS = "snackbar-countdown";

export const SNACKBAR_TONES: Record<
  SnackbarSeverity,
  { color: string; Icon: typeof InfoOutlined }
> = {
  [SnackbarSeverity.Success]: {
    color: "var(--green)",
    Icon: CheckCircleOutlined,
  },
  [SnackbarSeverity.Error]: {
    color: "var(--red)",
    Icon: ErrorOutlineOutlined,
  },
  [SnackbarSeverity.Warning]: {
    color: "var(--yellow)",
    Icon: WarningAmberOutlined,
  },
  [SnackbarSeverity.Info]: {
    color: "var(--accent)",
    Icon: InfoOutlined,
  },
};

export const ACTION_ICONS: Record<SnackbarActionKind, typeof InfoOutlined> = {
  [SnackbarActionKind.View]: VisibilityOutlined,
  [SnackbarActionKind.Undo]: UndoOutlined,
};
