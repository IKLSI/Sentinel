import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type InviteUserFormValues,
  inviteUserSchema,
} from "@/components/features/Users/schemas";
import type { Props } from "@/components/routes/Admin/Users/_components/InviteModal/types";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormSelectField } from "@/components/ui/forms/FormSelectField";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { ROLE_LABEL_KEYS, USER_ROLES } from "@/constants/roles";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useInviteUserMutation } from "@/domains/users/mutations";
import { UserRole } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const InviteModal: React.FC<Props> = ({ open, onClose }) => {
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const onError = useApiErrorSnackbar("settings.toast.invite_error");
  const fieldId = useId();

  const {
    register,
    handleSubmit: handleFormSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteUserFormValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: { email: "", role: UserRole.Developer },
  });
  const inviteMutation = useInviteUserMutation();
  const submitting = inviteMutation.isPending;

  const handleClose = () => {
    onClose();
    reset({ email: "", role: UserRole.Developer });
  };

  const handleInvite = handleFormSubmit((data) => {
    inviteMutation.mutate(
      { data },
      {
        onSuccess: () => {
          popSnackbar(t("settings.toast.invite_sent"), "success");
          handleClose();
        },
        onError,
      },
    );
  });

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("settings.invite.title")}
      onSubmit={handleInvite}
      cancelLabel={t("settings.invite.cancel")}
      submitLabel={t("settings.invite.send")}
      pendingLabel={t("settings.invite.sending")}
      pending={submitting}
    >
      <FormTextField
        id={`${fieldId}-email`}
        label={t("settings.invite.email_label")}
        registration={register("email")}
        error={errors.email}
        t={t}
        type="email"
        placeholder={t("settings.invite.email_placeholder")}
        required
      />

      <FormSelectField
        id={`${fieldId}-role`}
        label={t("settings.invite.role_label")}
        registration={register("role")}
      >
        {USER_ROLES.map((role) => (
          <option key={role} value={role}>
            {t(ROLE_LABEL_KEYS[role])}
          </option>
        ))}
      </FormSelectField>
    </FormModal>
  );
};
