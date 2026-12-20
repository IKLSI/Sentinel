import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { CLOSE_AFTER_COPY_MS } from "@/components/routes/Admin/Settings/_components/ApiKeySecretDialog/constants";
import type { Props } from "@/components/routes/Admin/Settings/_components/ApiKeySecretDialog/types";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";

export const ApiKeySecretDialog: React.FC<Props> = ({ secretKey, onClose }) => {
  const { t } = useTranslation();
  const { copy, copied, reset } = useCopyToClipboard();
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const handleClose = () => {
    clearTimeout(closeTimerRef.current);
    onClose();
    reset();
  };

  const handleCopy = async () => {
    if (!secretKey) return;
    if (await copy(secretKey.key))
      closeTimerRef.current = setTimeout(handleClose, CLOSE_AFTER_COPY_MS);
  };

  return (
    <AppModal
      open={secretKey !== null}
      onClose={handleClose}
      title={t("settings.api_keys.secret_title")}
      maxWidth="sm"
      actions={
        <Button
          variant="contained"
          size="small"
          onClick={copied ? handleClose : handleCopy}
          startIcon={
            copied ? (
              <CheckCircleOutlineOutlined
                sx={{ fontSize: "13px !important" }}
              />
            ) : (
              <ContentCopyOutlined sx={{ fontSize: "13px !important" }} />
            )
          }
          sx={
            copied
              ? {
                  background: "var(--green-fill)",
                  "&:hover": {
                    background:
                      "color-mix(in srgb, var(--green-fill) 88%, white)",
                  },
                }
              : undefined
          }
        >
          {copied
            ? t("settings.api_keys.secret_close")
            : t("settings.api_keys.secret_copy")}
        </Button>
      }
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "color-mix(in srgb, var(--orange) 10%, transparent)",
            border:
              "1px solid color-mix(in srgb, var(--orange) 30%, transparent)",
            borderRadius: "var(--r-sm)",
            p: "10px 14px",
          }}
        >
          <WarningAmberOutlined
            sx={{ fontSize: 14, color: "var(--orange)", flexShrink: 0 }}
          />
          <Box
            sx={{ fontSize: "12px", color: "var(--orange)", fontWeight: 500 }}
          >
            {t("settings.api_keys.secret_warning")}
          </Box>
        </Box>

        <Box
          sx={{
            background: "var(--s3)",
            border: "1px solid var(--border)",
            borderRadius: "var(--r-sm)",
            p: "14px 16px",
            fontSize: "13px",
            fontFamily: "var(--font-mono)",
            color: "var(--text)",
            letterSpacing: "0.04em",
          }}
        >
          {secretKey ? `${secretKey.key.slice(0, 16)}${"•".repeat(20)}` : ""}
        </Box>
      </Box>
    </AppModal>
  );
};
