import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { getRouteApi } from "@tanstack/react-router";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AuthLayout } from "@/components/features/Auth/AuthLayout";
import { AuthSubmitButton } from "@/components/features/Auth/AuthSubmitButton";
import { AuthPageSuccess } from "@/components/features/Auth/AuthSuccessPanel";
import { SentinelWordmark } from "@/components/layout/SentinelWordmark";
import type { Status } from "@/components/routes/External/VerifyEmail/types";
import { ROUTES } from "@/constants/routes";
import { useVerifyEmailMutation } from "@/domains/auth/mutations";

const routeApi = getRouteApi("/verify-email");

export const VerifyEmailPage: React.FC = () => {
  const navigate = routeApi.useNavigate();
  const { token } = routeApi.useSearch();
  const { t } = useTranslation();
  const [status, setStatus] = useState<Status>("loading");
  const verifyEmailMutation = useVerifyEmailMutation();
  const verify = verifyEmailMutation.mutate;
  const verifiedToken = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    if (verifiedToken.current === token) return;
    verifiedToken.current = token;
    verify(
      { data: { token } },
      {
        onSuccess: () => setStatus("success"),
        onError: () => setStatus("error"),
      },
    );
  }, [token, verify]);

  return (
    <AuthLayout>
      <Box sx={{ mb: "32px", color: "var(--text)" }}>
        <SentinelWordmark height={14} />
      </Box>

      {status === "loading" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
            py: "40px",
          }}
        >
          <CircularProgress size={28} />
          <Box
            component="p"
            sx={{ m: 0, fontSize: "13px", color: "var(--auth-gray-500)" }}
          >
            {t("auth.verify_email.loading")}
          </Box>
        </Box>
      )}

      {status !== "loading" && (
        <AuthPageSuccess
          failed={status === "error"}
          title={
            status === "error"
              ? t("auth.verify_email.error_title")
              : t("auth.verify_email.success_title")
          }
          subtitle={
            status === "error"
              ? t("auth.verify_email.error_sub")
              : t("auth.verify_email.success_sub")
          }
        >
          <AuthSubmitButton
            spaced
            onClick={() => navigate({ to: ROUTES.LOGIN })}
          >
            {t("auth.verify_email.go_to_login")}
          </AuthSubmitButton>
        </AuthPageSuccess>
      )}
    </AuthLayout>
  );
};
