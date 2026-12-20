import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import UndoOutlined from "@mui/icons-material/UndoOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Slide from "@mui/material/Slide";
import Snackbar from "@mui/material/Snackbar";
import type { TransitionProps } from "@mui/material/transitions";
import type React from "react";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { useT } from "@/contexts/I18nContext";
import type { SnackbarState } from "@/contexts/types";
import { SnackbarActionKind, SnackbarSeverity } from "@/enums";
import { REDUCED_MOTION, snackbarCountdown } from "@/styles/keyframes";

const SNACKBAR_DURATION_MS = 4000;
const SNACKBAR_WITH_ACTION_DURATION_MS = 7000;
const COUNTDOWN_CLASS = "snackbar-countdown";

const SNACKBAR_TONES: Record<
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

const ACTION_ICONS: Record<SnackbarActionKind, typeof InfoOutlined> = {
  [SnackbarActionKind.View]: VisibilityOutlined,
  [SnackbarActionKind.Undo]: UndoOutlined,
};

const SlideFromRight = (
  props: TransitionProps & { children: React.ReactElement },
) => <Slide {...props} direction="left" />;

const isUrgent = (severity: SnackbarSeverity) =>
  severity === SnackbarSeverity.Error || severity === SnackbarSeverity.Warning;

interface SnackbarViewportProps {
  snackbar: SnackbarState;
  closeSnackbar: () => void;
  runAction: () => void;
}

export const SnackbarViewport: React.FC<SnackbarViewportProps> = ({
  snackbar,
  closeSnackbar,
  runAction,
}) => {
  const t = useT();
  const { action } = snackbar;
  const ActionIcon = ACTION_ICONS[action?.kind ?? SnackbarActionKind.View];
  const tone = SNACKBAR_TONES[snackbar.severity];
  const duration = action
    ? SNACKBAR_WITH_ACTION_DURATION_MS
    : SNACKBAR_DURATION_MS;

  return (
    <Snackbar
      key={snackbar.id}
      open={snackbar.open}
      onClose={(_, reason) => reason !== "clickaway" && closeSnackbar()}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      slots={{ transition: SlideFromRight }}
    >
      <Box
        role={isUrgent(snackbar.severity) ? "alert" : "status"}
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          minWidth: { xs: "calc(100vw - 32px)", sm: "320px" },
          maxWidth: "420px",
          p: "12px 8px 12px 12px",
          overflow: "hidden",
          background: "var(--s1)",
          border: "1px solid var(--border)",
          borderRadius: "var(--r-md)",
          boxShadow: "var(--sh-3)",
          [`&:hover .${COUNTDOWN_CLASS}`]: { animationPlayState: "paused" },
        }}
      >
        <Box
          aria-hidden
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            color: tone.color,
          }}
        >
          <tone.Icon sx={{ fontSize: 20 }} />
        </Box>

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            fontSize: "13px",
            fontWeight: 500,
            lineHeight: 1.4,
            color: "var(--text)",
          }}
        >
          {snackbar.message}
        </Box>

        {action && (
          <AppTooltip title={action.label}>
            <IconButton
              size="small"
              aria-label={action.label}
              onClick={runAction}
              sx={{
                flexShrink: 0,
                color: "var(--accent)",
                "&:hover": {
                  background: "var(--accent-subtle)",
                  color: "var(--accent)",
                },
              }}
            >
              <ActionIcon sx={{ fontSize: 17 }} />
            </IconButton>
          </AppTooltip>
        )}

        <IconButton
          size="small"
          aria-label={t("common.close")}
          onClick={closeSnackbar}
          sx={{ flexShrink: 0 }}
        >
          <CloseOutlined sx={{ fontSize: 16 }} />
        </IconButton>

        <Box
          aria-hidden
          className={COUNTDOWN_CLASS}
          onAnimationEnd={closeSnackbar}
          sx={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "2px",
            background: tone.color,
            opacity: 0.55,
            transformOrigin: "left center",
            animation: `${snackbarCountdown} ${duration}ms linear forwards`,
            [REDUCED_MOTION]: { opacity: 0 },
          }}
        />
      </Box>
    </Snackbar>
  );
};
