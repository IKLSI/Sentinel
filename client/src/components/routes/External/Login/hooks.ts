import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type LoginFormValues,
  loginSchema,
} from "@/components/features/Auth/schemas";
import { clearExpiredSession, expiredSessionReturnTo } from "@/configs/session";
import { ROUTES } from "@/constants/routes";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useResendVerificationMutation } from "@/domains/auth/mutations";
import { useApiError } from "@/hooks/useApiError";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useAuth } from "@/hooks/useAuth";

const LOGIN_FOCUS_DELAY_MS = 750;

export function useLoginForm() {
  const { login } = useAuth();
  const resendVerificationMutation = useResendVerificationMutation();
  const { popSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const apiError = useApiError();
  const onResendError = useApiErrorSnackbar("auth.login.invalid_credentials");
  const {
    register,
    handleSubmit: handleFormSubmit,
    getValues,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showResend, setShowResend] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setFocus("email"), LOGIN_FOCUS_DELAY_MS);
    return () => clearTimeout(id);
  }, [setFocus]);

  const clearErrorOnChange = (
    field: UseFormRegisterReturn,
  ): UseFormRegisterReturn => ({
    ...field,
    onChange: async (e) => {
      const result = await field.onChange(e);
      setHasError(false);
      return result;
    },
  });

  const onSubmit = handleFormSubmit(async (data) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      const returnTo = expiredSessionReturnTo();
      clearExpiredSession();
      if (returnTo && returnTo !== ROUTES.LOGIN) navigate({ href: returnTo });
      else navigate({ to: ROUTES.DASHBOARD });
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      if (status === 403) {
        setShowResend(true);
        popSnackbar(
          apiError(err, t("auth.login.email_not_verified")),
          "warning",
        );
      } else {
        setHasError(status === 401);
        popSnackbar(
          apiError(
            err,
            status === 401
              ? t("auth.login.invalid_credentials")
              : t("auth.login.unexpected_error"),
          ),
          "error",
        );
      }
    } finally {
      setLoading(false);
    }
  });

  const handleResend = () => {
    const email = getValues("email");
    if (!email) {
      popSnackbar(t("auth.login.email_required_for_resend"), "warning");
      return;
    }
    resendVerificationMutation.mutate(
      { data: { email } },
      {
        onSuccess: () => popSnackbar(t("auth.login.resend_done"), "success"),
        onError: onResendError,
      },
    );
  };

  return {
    register,
    errors,
    loading,
    hasError,
    showResend,
    clearErrorOnChange,
    onSubmit,
    handleResend,
  };
}
