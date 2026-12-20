import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import { useEffect, useId } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  type OrganizationFormValues,
  organizationSchema,
} from "@/components/routes/Admin/Organisation/schemas";
import { Card } from "@/components/ui/common/Card";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { FormSelectField } from "@/components/ui/forms/FormSelectField";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { SaveFooter } from "@/components/ui/forms/SaveFooter";
import { SEVERITY_LABEL_KEYS } from "@/constants/severities";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useUpdateOrganizationSettingsMutation } from "@/domains/settings/mutations";
import { useOrganizationSettingsQuery } from "@/domains/settings/queries";
import { VulnerabilitySeverity } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useWarnFirstError } from "@/hooks/useWarnFirstError";

const SEVERITY_VALUES = Object.values(VulnerabilitySeverity);

const ALERTS_DISABLED_VALUE = "None";

const ORGANIZATION_FIELD_SKELETONS = ["name", "severity"];

const ORGANIZATION_FIELDS_SX = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "8px",
  px: "16px",
  py: "12px",
} as const;

const ORGANIZATION_FOOTER_SX = {
  px: "16px",
  py: "10px",
  display: "flex",
  justifyContent: "flex-end",
} as const;

const DEFAULT_ORGANIZATION_FORM: OrganizationFormValues = {
  name: "",
  securityAlertsEnabled: true,
  alertMinSeverity: VulnerabilitySeverity.High,
};

export const OrganizationIdentityCard: React.FC = () => {
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const fieldId = useId();
  const onOrgUpdateError = useApiErrorSnackbar(
    "settings.toast.org_update_error",
  );
  const warnFirstError = useWarnFirstError();

  const severities = [
    { value: ALERTS_DISABLED_VALUE, label: t("settings.severity.None") },
    ...SEVERITY_VALUES.map((value) => ({
      value,
      label: t(SEVERITY_LABEL_KEYS[value]),
    })),
  ];

  const organizationQuery = useOrganizationSettingsQuery();
  const org = organizationQuery.data ?? null;
  const updateOrg = useUpdateOrganizationSettingsMutation();

  const orgForm = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: DEFAULT_ORGANIZATION_FORM,
  });
  const resetOrgForm = orgForm.reset;

  useEffect(() => {
    if (!org) return;
    resetOrgForm(
      {
        name: org.name,
        securityAlertsEnabled: org.securityAlertsEnabled,
        alertMinSeverity: org.alertMinSeverity,
      },
      { keepDirtyValues: true },
    );
  }, [org, resetOrgForm]);

  const handleSaveOrg = orgForm.handleSubmit((values) => {
    updateOrg.mutate(
      {
        data: {
          name: values.name,
          securityAlertsEnabled: values.securityAlertsEnabled,
          alertMinSeverity: values.alertMinSeverity,
        },
      },
      {
        onSuccess: () =>
          popSnackbar(t("settings.toast.org_updated"), "success"),
        onError: onOrgUpdateError,
      },
    );
  }, warnFirstError);

  const securityAlertsEnabled = orgForm.watch("securityAlertsEnabled");
  const alertMinSeverity = orgForm.watch("alertMinSeverity");

  const handleSeverityChange = (value: string) => {
    const severity = SEVERITY_VALUES.find((s) => s === value);
    orgForm.setValue("securityAlertsEnabled", severity !== undefined, {
      shouldDirty: true,
    });
    if (severity)
      orgForm.setValue("alertMinSeverity", severity, { shouldDirty: true });
  };

  return (
    <Card title={t("settings.org.identity")}>
      {organizationQuery.isLoading ? (
        <LoadingRegion label={t("settings.org.loading")}>
          <Box sx={ORGANIZATION_FIELDS_SX}>
            {ORGANIZATION_FIELD_SKELETONS.map((field) => (
              <Box
                key={field}
                sx={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                <Skeleton variant="rounded" width={140} height={12} />
                <Skeleton variant="rounded" height={38} />
              </Box>
            ))}
          </Box>
          <Box sx={ORGANIZATION_FOOTER_SX}>
            <Skeleton variant="rounded" width={110} height={30} />
          </Box>
        </LoadingRegion>
      ) : (
        <>
          <Box sx={ORGANIZATION_FIELDS_SX}>
            <FormTextField
              id={`${fieldId}-name`}
              label={t("settings.org.name_label")}
              registration={orgForm.register("name")}
            />
            <FormSelectField
              id={`${fieldId}-severity`}
              label={t("settings.org.alert_min_severity_label")}
              value={
                securityAlertsEnabled ? alertMinSeverity : ALERTS_DISABLED_VALUE
              }
              onValueChange={handleSeverityChange}
            >
              {severities.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </FormSelectField>
          </Box>

          <SaveFooter
            onSave={handleSaveOrg}
            saving={updateOrg.isPending}
            disabled={!orgForm.formState.isDirty}
            label={t("settings.org.save")}
            savingLabel={t("settings.org.saving")}
            py="10px"
          />
        </>
      )}
    </Card>
  );
};
