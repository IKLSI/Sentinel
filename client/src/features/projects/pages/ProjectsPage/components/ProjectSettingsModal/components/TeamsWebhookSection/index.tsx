import ChatBubbleOutlineOutlined from "@mui/icons-material/ChatBubbleOutlineOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import TextField from "@mui/material/TextField";
import type React from "react";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import {
  useTestTeamsWebhookMutation,
  useUpdateTeamsWebhookMutation,
} from "@/domains/projects/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

interface Props {
  projectId: string;
  configured: boolean;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
}

const fieldHintSx = {
  mt: "6px",
  fontSize: "11px",
  color: "var(--muted)",
  lineHeight: 1.5,
} as const;

const WEBHOOK_MAX_LENGTH = 2048;

const fieldLabelSx = {
  display: "block",
  mb: "6px",
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--text)",
} as const;

export const TeamsWebhookSection: React.FC<Props> = ({
  projectId,
  configured,
  value,
  onChange,
  error,
  disabled,
}) => {
  const t = useT();
  const { popSnackbar } = useSnackbar();
  const updateMutation = useUpdateTeamsWebhookMutation();
  const testMutation = useTestTeamsWebhookMutation();
  const onSaveError = useApiErrorSnackbar("projects.teams.save_error");
  const onTestError = useApiErrorSnackbar("projects.teams.test_error");
  const busy = updateMutation.isPending || testMutation.isPending || disabled;

  const remove = () =>
    updateMutation.mutate(
      { id: projectId, data: { url: null } },
      {
        onSuccess: () => popSnackbar(t("projects.teams.removed"), "success"),
        onError: onSaveError,
      },
    );

  const sendTest = () =>
    testMutation.mutate(
      { id: projectId },
      {
        onSuccess: () => popSnackbar(t("projects.teams.test_sent"), "success"),
        onError: onTestError,
      },
    );

  return (
    <Box>
      <Box component="label" htmlFor="project-teams-webhook" sx={fieldLabelSx}>
        {t("projects.teams.title")}
      </Box>
      <TextField
        id="project-teams-webhook"
        type="password"
        autoComplete="off"
        fullWidth
        size="small"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        error={!!error}
        helperText={error ? t(error) : undefined}
        placeholder={
          configured
            ? t("projects.teams.placeholder_configured")
            : t("projects.teams.url_placeholder")
        }
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <ChatBubbleOutlineOutlined
                  sx={{ fontSize: 16, color: "var(--muted)" }}
                />
              </InputAdornment>
            ),
          },
          htmlInput: {
            maxLength: WEBHOOK_MAX_LENGTH,
            style: { fontFamily: "var(--font-mono)", fontSize: "12px" },
          },
        }}
      />
      <Box sx={fieldHintSx}>{t("projects.teams.hint")}</Box>
      {configured && (
        <Box sx={{ display: "flex", gap: "8px", mt: "6px" }}>
          <Button
            size="small"
            color="inherit"
            onClick={sendTest}
            disabled={busy}
          >
            {t("projects.teams.test")}
          </Button>
          <Button size="small" color="inherit" onClick={remove} disabled={busy}>
            {t("projects.teams.remove")}
          </Button>
        </Box>
      )}
    </Box>
  );
};
