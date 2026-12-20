import CloseRounded from "@mui/icons-material/CloseRounded";
import DevicesOutlined from "@mui/icons-material/DevicesOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import { useTranslation } from "react-i18next";
import { PROFILE_CARD_SX } from "@/components/routes/App/Profile/constants";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { Card } from "@/components/ui/common/Card";
import { useSnackbar } from "@/contexts/SnackbarContext";
import {
  useRevokeOtherSessionsMutation,
  useRevokeSessionMutation,
} from "@/domains/users/mutations";
import { useMySessionsQuery } from "@/domains/users/queries";
import { formatShortDateTime } from "@/formatters/date";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useLanguage } from "@/hooks/useLanguage";

const ROW_SX = {
  px: "16px",
  py: "11px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  borderBottom: "1px solid var(--border)",
} as const;

const ICON_SX = {
  width: 32,
  height: 32,
  borderRadius: "var(--r)",
  display: "grid",
  placeItems: "center",
  background: "var(--s2)",
  color: "var(--muted2)",
  flexShrink: 0,
} as const;

const SKELETON_ROWS = ["first", "second"];

const REVOKE_OTHERS_SX = {
  px: "10px",
  color: "var(--text-secondary)",
  "&:hover": { color: "var(--red)", background: "transparent" },
} as const;

const REVOKE_SX = {
  color: "var(--muted)",
  "&:hover": {
    color: "var(--red)",
    background: "color-mix(in srgb, var(--red) 8%, transparent)",
  },
} as const;

const SESSIONS_CARD_SX = {
  ...PROFILE_CARD_SX,
  flex: "0 1 auto",
  minHeight: "150px",
} as const;

const SESSIONS_LIST_SX = {
  flex: 1,
  minHeight: 0,
  overflowY: "auto",
  "& > :last-of-type": { borderBottom: "none" },
} as const;

export const SessionsCard: React.FC = () => {
  const { t } = useTranslation();
  const { culture } = useLanguage();
  const { popSnackbar } = useSnackbar();
  const sessionsQuery = useMySessionsQuery();
  const revokeSession = useRevokeSessionMutation();
  const revokeOthers = useRevokeOtherSessionsMutation();
  const onRevokeError = useApiErrorSnackbar("profile.sessions.revoke_error");
  const sessions = sessionsQuery.data ?? [];
  const hasOthers = sessions.some((session) => !session.isCurrent);

  const handleRevoke = (id: string) =>
    revokeSession.mutate(
      { id },
      {
        onSuccess: () => popSnackbar(t("profile.sessions.revoked"), "success"),
        onError: onRevokeError,
      },
    );

  const handleRevokeOthers = () =>
    revokeOthers.mutate(
      {},
      {
        onSuccess: () =>
          popSnackbar(t("profile.sessions.others_revoked"), "success"),
        onError: onRevokeError,
      },
    );

  return (
    <Card
      title={t("profile.section.sessions")}
      sx={SESSIONS_CARD_SX}
      action={
        hasOthers ? (
          <Button
            size="small"
            color="inherit"
            onClick={handleRevokeOthers}
            disabled={revokeOthers.isPending}
            sx={REVOKE_OTHERS_SX}
          >
            {t("profile.sessions.revoke_others")}
          </Button>
        ) : undefined
      }
    >
      <Box sx={SESSIONS_LIST_SX}>
        {sessionsQuery.isLoading
          ? SKELETON_ROWS.map((row) => (
              <Box key={row} sx={ROW_SX}>
                <Skeleton variant="rounded" width={32} height={32} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width="40%" />
                  <Skeleton variant="text" width="25%" />
                </Box>
              </Box>
            ))
          : sessions.map((session) => (
              <Box key={session.id} sx={ROW_SX}>
                <Box sx={ICON_SX}>
                  <DevicesOutlined sx={{ fontSize: 17 }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "13px",
                      fontWeight: 600,
                      color: "var(--text)",
                    }}
                  >
                    {session.deviceLabel ??
                      t("profile.sessions.unknown_device")}
                  </Box>
                  <Box
                    sx={{ fontSize: "12px", color: "var(--muted2)", mt: "2px" }}
                  >
                    {t("profile.sessions.last_used", {
                      date: formatShortDateTime(session.lastUsedAt, culture),
                    })}
                  </Box>
                </Box>
                {!session.isCurrent && (
                  <AppTooltip title={t("profile.sessions.revoke")}>
                    <IconButton
                      size="small"
                      aria-label={t("profile.sessions.revoke")}
                      onClick={() => handleRevoke(session.id)}
                      disabled={revokeSession.isPending}
                      sx={REVOKE_SX}
                    >
                      <CloseRounded sx={{ fontSize: 17 }} />
                    </IconButton>
                  </AppTooltip>
                )}
              </Box>
            ))}
      </Box>
    </Card>
  );
};
