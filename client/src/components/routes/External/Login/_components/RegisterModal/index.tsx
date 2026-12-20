import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { AuthModalSuccess } from "@/components/features/Auth/AuthSuccessPanel";
import {
  type RegisterFormValues,
  registerSchema,
} from "@/components/features/Auth/schemas";
import type { RegisterModalProps } from "@/components/routes/External/Login/_components/RegisterModal/types";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { PasswordTextField } from "@/components/ui/forms/PasswordTextField";
import { ROUTES } from "@/constants/routes";
import { useSnackbar } from "@/contexts/SnackbarContext";
import {
  useRegisterMutation,
  useResendVerificationMutation,
} from "@/domains/auth/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

const EMPTY_FORM: RegisterFormValues = {
  organizationName: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

const LEGAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
  sx: {
    color: "var(--accent)",
    fontWeight: 600,
    textDecoration: "none",
    "&:hover": { textDecoration: "underline" },
  },
} as const;

export const RegisterModal: React.FC<RegisterModalProps> = ({ onClose }) => {
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const onError = useApiErrorSnackbar("auth.register.error_generic");
  const {
    register,
    handleSubmit: handleFormSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: EMPTY_FORM,
  });
  const registerMutation = useRegisterMutation();
  const resendVerificationMutation = useResendVerificationMutation();
  const orgId = useId();
  const firstNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const onSubmit = handleFormSubmit((data) => {
    registerMutation.mutate({ data }, { onError });
  });

  const handleResend = () => {
    resendVerificationMutation.mutate(
      { data: { email: getValues("email") } },
      {
        onSuccess: () => popSnackbar(t("auth.register.resend_done"), "success"),
        onError,
      },
    );
  };

  return (
    <FormModal
      open
      onClose={onClose}
      title={t("auth.register.form_title")}
      onSubmit={onSubmit}
      submitLabel={t("auth.register.submit")}
      pending={registerMutation.isPending}
      success={
        registerMutation.isSuccess
          ? {
              content: (
                <AuthModalSuccess
                  title={t("auth.register.success_title")}
                  subtitle={t("auth.register.success_sub")}
                />
              ),
              secondaryActions: (
                <Button
                  variant="contained"
                  size="small"
                  color="inherit"
                  onClick={handleResend}
                  disabled={resendVerificationMutation.isPending}
                  sx={{ mr: "auto" }}
                >
                  {t("auth.register.resend_link")}
                </Button>
              ),
            }
          : undefined
      }
    >
      <FormTextField
        id={orgId}
        label={t("auth.register.organization_label")}
        registration={register("organizationName")}
        autoFocus
        error={errors.organizationName}
        t={t}
        placeholder={t("auth.register.organization_placeholder")}
        autoComplete="organization"
        required
      />

      <Box sx={{ display: "flex", gap: "14px" }}>
        <FormTextField
          id={firstNameId}
          label={t("auth.register.firstname_label")}
          registration={register("firstName")}
          error={errors.firstName}
          t={t}
          placeholder={t("auth.register.firstname_placeholder")}
          autoComplete="given-name"
          required
          sx={{ flex: 1, minWidth: 0 }}
        />
        <FormTextField
          id={lastNameId}
          label={t("auth.register.lastname_label")}
          registration={register("lastName")}
          error={errors.lastName}
          t={t}
          placeholder={t("auth.register.lastname_placeholder")}
          autoComplete="family-name"
          required
          sx={{ flex: 1, minWidth: 0 }}
        />
      </Box>

      <FormTextField
        id={emailId}
        label={t("auth.register.email_label")}
        registration={register("email")}
        error={errors.email}
        t={t}
        type="email"
        placeholder={t("auth.register.email_placeholder")}
        autoComplete="email"
        required
      />

      <PasswordTextField
        id={passwordId}
        label={t("auth.register.password_label")}
        registration={register("password")}
        error={errors.password}
        t={t}
        placeholder={t("auth.register.password_placeholder")}
        autoComplete="new-password"
        required
        showLabel={t("auth.register.password_show")}
        hideLabel={t("auth.register.password_hide")}
      />

      <Box
        sx={{
          fontSize: "11.5px",
          lineHeight: 1.7,
          color: "var(--muted2)",
        }}
      >
        {t("legal.consent.prefix")}{" "}
        <Box component="a" href={ROUTES.PRIVACY} {...LEGAL_LINK_PROPS}>
          {t("legal.consent.privacy")}
        </Box>
        .
      </Box>
    </FormModal>
  );
};
