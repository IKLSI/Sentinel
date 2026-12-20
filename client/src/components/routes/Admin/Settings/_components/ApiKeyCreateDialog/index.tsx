import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  defaultExpirationDate,
  maxExpirationDate,
  minExpirationDate,
} from "@/components/routes/Admin/Settings/_components/ApiKeyCreateDialog/helpers";
import type { Props } from "@/components/routes/Admin/Settings/_components/ApiKeyCreateDialog/types";
import {
  type CreateApiKeyFormValues,
  createApiKeySchema,
} from "@/components/routes/Admin/Settings/schemas";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { useCreateApiKeyMutation } from "@/domains/apiKeys/mutations";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const ApiKeyCreateDialog: React.FC<Props> = ({
  open,
  onClose,
  onCreated,
}) => {
  const { t } = useTranslation();
  const onCreateError = useApiErrorSnackbar("settings.api_keys.create_error");
  const fieldId = useId();

  const createKeyMutation = useCreateApiKeyMutation();
  const creating = createKeyMutation.isPending;

  const {
    register,
    handleSubmit: handleFormSubmit,
    reset,
    formState: { isValid },
  } = useForm<CreateApiKeyFormValues>({
    resolver: zodResolver(createApiKeySchema),
    mode: "onChange",
    defaultValues: { name: "", expiresAt: defaultExpirationDate() },
  });

  const handleCreate = handleFormSubmit((data) => {
    createKeyMutation.mutate(
      { data: { name: data.name.trim(), expiresAt: data.expiresAt } },
      {
        onSuccess: (created) => {
          reset({ name: "", expiresAt: defaultExpirationDate() });
          onCreated(created);
        },
        onError: onCreateError,
      },
    );
  });

  const handleClose = () => {
    onClose();
    reset({ name: "", expiresAt: defaultExpirationDate() });
  };

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("settings.api_keys.modal_title")}
      maxWidth="xs"
      onSubmit={handleCreate}
      cancelLabel={t("settings.api_keys.modal_cancel")}
      submitLabel={t("settings.api_keys.modal_create")}
      pendingLabel={t("settings.api_keys.modal_creating")}
      pending={creating}
      disabled={!isValid}
      sx={{ gap: "16px" }}
    >
      <FormTextField
        id={`${fieldId}-name`}
        label={t("settings.api_keys.modal_name_label")}
        registration={register("name")}
        placeholder={t("settings.api_keys.modal_name_placeholder")}
        autoFocus
      />
      <FormTextField
        id={`${fieldId}-expires`}
        label={t("settings.api_keys.modal_expires_label")}
        registration={register("expiresAt")}
        type="date"
        required
        inputProps={{ min: minExpirationDate(), max: maxExpirationDate() }}
      />
    </FormModal>
  );
};
