import { zodResolver } from "@hookform/resolvers/zod";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import type React from "react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useFindingActions } from "@/components/features/Projects/findingActions";
import {
  type SuppressionFormValues,
  suppressionSchema,
} from "@/components/features/Projects/schemas";
import { DEFAULT_VALUES } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionModal/constants";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionModal/types";
import { FormModal } from "@/components/ui/common/modal/FormModal";
import { useSuppressVulnerabilityMutation } from "@/domains/projects/mutations";
import { SuppressionReason } from "@/enums";
import { isoDateInDays } from "@/formatters/date";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const SuppressionModal: React.FC<Props> = ({
  open,
  findingKey,
  vulnerabilityLabel,
  onClose,
}) => {
  const { t } = useTranslation();
  const { projectId } = useFindingActions();
  const [dateFocused, setDateFocused] = useState(false);
  const suppressMutation = useSuppressVulnerabilityMutation();
  const onSuppressError = useApiErrorSnackbar("tech_health.suppression.error");

  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm<SuppressionFormValues>({
    resolver: zodResolver(suppressionSchema),
    mode: "onChange",
    defaultValues: DEFAULT_VALUES,
  });

  const handleClose = () => {
    reset(DEFAULT_VALUES);
    onClose();
  };

  const onSubmit = handleSubmit((values) => {
    suppressMutation.mutate(
      {
        id: projectId,
        data: {
          findingKey,
          reason: values.reason,
          expiresAt: values.expiresAt || null,
        },
      },
      {
        onSuccess: () => {
          reset(DEFAULT_VALUES);
          onClose();
        },
        onError: onSuppressError,
      },
    );
  });

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      title={t("tech_health.suppression.title", {
        reference: vulnerabilityLabel,
      })}
      maxWidth="xs"
      onSubmit={onSubmit}
      pending={suppressMutation.isPending}
      pendingLabel={t("tech_health.suppression.confirm")}
      disabled={!isValid}
      submitLabel={t("tech_health.suppression.confirm")}
      sx={{ gap: "16px", pt: "6px" }}
    >
      <Controller
        name="reason"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            select
            fullWidth
            size="small"
            label={t("tech_health.suppression.reason_label")}
          >
            {Object.values(SuppressionReason).map((reason) => (
              <MenuItem key={reason} value={reason}>
                {t(`tech_health.suppression.reason.${reason}`)}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name="expiresAt"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            fullWidth
            size="small"
            type={field.value || dateFocused ? "date" : "text"}
            label={t("tech_health.suppression.expires_label")}
            onFocus={() => setDateFocused(true)}
            onBlur={() => {
              setDateFocused(false);
              field.onBlur();
            }}
            slotProps={{ htmlInput: { min: isoDateInDays(1) } }}
          />
        )}
      />
    </FormModal>
  );
};
