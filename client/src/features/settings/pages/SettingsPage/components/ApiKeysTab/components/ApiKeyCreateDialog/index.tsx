import { zodResolver } from "@hookform/resolvers/zod";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { useT } from "@/contexts/I18nContext";
import { useCreateApiKeyMutation } from "@/domains/apiKeys/mutations";
import type { CreatedApiKey } from "@/domains/apiKeys/types";
import {
  type CreateApiKeyFormValues,
  createApiKeySchema,
} from "@/features/settings/pages/SettingsPage/schemas";
import { isoDateInDays } from "@/formatters/date";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: (created: CreatedApiKey) => void;
}

const API_KEY_MAX_LIFETIME_DAYS = 365;
const API_KEY_DEFAULT_LIFETIME_DAYS = 90;

const minExpirationDate = (): string => isoDateInDays(1);

const maxExpirationDate = (): string =>
  isoDateInDays(API_KEY_MAX_LIFETIME_DAYS - 1);

const defaultExpirationDate = (): string =>
  isoDateInDays(API_KEY_DEFAULT_LIFETIME_DAYS);

export const ApiKeyCreateDialog: React.FC<Props> = ({
  open,
  onClose,
  onCreated,
}) => {
  const t = useT();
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
