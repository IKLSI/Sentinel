import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { AuthModalSuccess } from "@/components/features/Auth/AuthModalSuccess";
import {
  type ForgotPasswordFormValues,
  forgotPasswordSchema,
} from "@/components/features/Auth/schemas";
import type { ForgotPasswordModalProps } from "@/components/routes/External/Login/_components/ForgotPasswordModal/types";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { useForgotPasswordMutation } from "@/domains/auth/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  onClose,
}) => {
  const { t } = useTranslation();
  const onError = useApiErrorSnackbar("auth.forgot_password.error_generic");
  const {
    register,
    handleSubmit: handleFormSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const forgotPasswordMutation = useForgotPasswordMutation();
  const emailId = useId();

  const onSubmit = handleFormSubmit((data) => {
    forgotPasswordMutation.mutate({ data: { email: data.email } }, { onError });
  });

  return (
    <FormModal
      open
      onClose={onClose}
      title={t("auth.forgot_password.form_title")}
      maxWidth="xs"
      onSubmit={onSubmit}
      submitLabel={t("auth.forgot_password.submit")}
      pending={forgotPasswordMutation.isPending}
      success={
        forgotPasswordMutation.isSuccess
          ? {
              content: (
                <AuthModalSuccess
                  title={t("auth.forgot_password.success_title")}
                  subtitle={t("auth.forgot_password.success_sub")}
                />
              ),
            }
          : undefined
      }
    >
      <FormTextField
        id={emailId}
        label={t("auth.forgot_password.email_label")}
        registration={register("email")}
        autoFocus
        error={errors.email}
        t={t}
        type="email"
        placeholder={t("auth.forgot_password.email_placeholder")}
        autoComplete="email"
        required
      />
    </FormModal>
  );
};
