import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type DeleteAccountFormValues,
  deleteAccountSchema,
} from "@/components/features/Users/schemas";
import { EMPTY_FORM } from "@/components/routes/App/Profile/_components/DeleteAccountModal/constants";
import type { Props } from "@/components/routes/App/Profile/_components/DeleteAccountModal/types";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { endSession } from "@/configs/session";
import { ROUTES } from "@/constants/routes";
import { useDeleteMyAccountMutation } from "@/domains/users/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const DeleteAccountModal: React.FC<Props> = ({ open, onClose }) => {
  const { t } = useTranslation();
  const onDeleteError = useApiErrorSnackbar("profile.gdpr.delete_error");
  const fieldId = useId();
  const { register, handleSubmit, reset, watch } =
    useForm<DeleteAccountFormValues>({
      resolver: zodResolver(deleteAccountSchema),
      defaultValues: EMPTY_FORM,
    });
  const hasPassword = watch("password").trim().length > 0;

  const deleteAccount = useDeleteMyAccountMutation();
  const deletingAccount = deleteAccount.isPending;

  const closeAndReset = () => {
    onClose();
    reset(EMPTY_FORM);
  };

  const handleDeleteAccount = handleSubmit(({ password }) => {
    deleteAccount.mutate(
      { data: { password } },
      {
        onSuccess: () => {
          endSession();
          window.location.href = ROUTES.LOGIN;
        },
        onError: onDeleteError,
      },
    );
  });

  return (
    <FormModal
      open={open}
      onClose={closeAndReset}
      title={t("profile.gdpr.delete_confirm_title")}
      maxWidth="xs"
      onSubmit={handleDeleteAccount}
      cancelLabel={t("profile.gdpr.cancel")}
      submitLabel={t("profile.gdpr.delete_confirm")}
      pendingLabel={t("profile.gdpr.deleting")}
      pending={deletingAccount}
      disabled={!hasPassword}
      color="error"
      sx={{ gap: "16px" }}
    >
      <Box
        sx={{
          fontSize: "13px",
          color: "var(--text-secondary)",
          lineHeight: 1.65,
        }}
      >
        {t("profile.gdpr.delete_confirm_body")}
      </Box>
      <FormTextField
        id={`${fieldId}-password`}
        label={t("profile.gdpr.delete_password_label")}
        registration={register("password")}
        type="password"
        autoFocus
      />
    </FormModal>
  );
};
