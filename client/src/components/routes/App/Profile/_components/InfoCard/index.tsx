import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import type React from "react";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type ProfileInfoFormValues,
  profileInfoSchema,
} from "@/components/features/Users/schemas";
import { PROFILE_CARD_SX } from "@/components/routes/App/Profile/constants";
import { Card } from "@/components/ui/common/Card";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { SaveFooter } from "@/components/ui/forms/SaveFooter";
import { ROLE_LABEL_KEYS } from "@/constants/roles";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useUpdateMyProfileMutation } from "@/domains/users/mutations";
import type { UserRole } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useAuth } from "@/hooks/useAuth";
import { useWarnFirstError } from "@/hooks/useWarnFirstError";

export const InfoCard: React.FC = () => {
  const { user, setUser } = useAuth();
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const fieldId = useId();
  const onUpdateError = useApiErrorSnackbar("profile.toast.update_error");
  const warnFirstError = useWarnFirstError();

  const {
    register,
    handleSubmit,
    formState: { isDirty },
  } = useForm<ProfileInfoFormValues>({
    resolver: zodResolver(profileInfoSchema),
    values: {
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
    },
  });

  const updateProfile = useUpdateMyProfileMutation();

  const handleSave = handleSubmit(
    (values) =>
      updateProfile.mutate(
        { data: values },
        {
          onSuccess: (updated) => {
            if (user)
              setUser({
                ...user,
                firstName: updated.firstName,
                lastName: updated.lastName,
              });
            popSnackbar(t("profile.toast.updated"), "success");
          },
          onError: onUpdateError,
        },
      ),
    warnFirstError,
  );

  return (
    <Card title={t("profile.section.info")} sx={PROFILE_CARD_SX}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "8px",
          px: "16px",
          py: "8px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <FormTextField
          id={`${fieldId}-first_name`}
          label={t("profile.field.first_name")}
          registration={register("firstName")}
        />
        <FormTextField
          id={`${fieldId}-last_name`}
          label={t("profile.field.last_name")}
          registration={register("lastName")}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "8px",
          px: "16px",
          py: "8px",
          pb: "12px",
        }}
      >
        <FormTextField
          id={`${fieldId}-email`}
          label={t("profile.field.email")}
          type="email"
          value={user?.email ?? ""}
          readOnly
        />
        <FormTextField
          id={`${fieldId}-role`}
          label={t("profile.field.role")}
          value={
            user?.role && ROLE_LABEL_KEYS[user.role as UserRole]
              ? t(ROLE_LABEL_KEYS[user.role as UserRole])
              : (user?.role ?? "")
          }
          readOnly
        />
      </Box>

      <SaveFooter
        onSave={handleSave}
        saving={updateProfile.isPending}
        disabled={!isDirty}
        label={t("profile.button.save")}
        savingLabel={t("profile.button.saving")}
      />
    </Card>
  );
};
