import type { OrganizationFormValues } from "@/components/routes/Admin/Organisation/schemas";
import { VulnerabilitySeverity } from "@/enums";

export const SEVERITY_VALUES = Object.values(VulnerabilitySeverity);

export const ALERTS_DISABLED_VALUE = "None";

export const ORGANIZATION_FIELD_SKELETONS = ["name", "severity"];

export const DEFAULT_ORGANIZATION_FORM: OrganizationFormValues = {
  name: "",
  securityAlertsEnabled: true,
  alertMinSeverity: VulnerabilitySeverity.High,
};

export const ORGANIZATION_FIELDS_SX = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: "8px",
  px: "16px",
  py: "12px",
} as const;

export const ORGANIZATION_FOOTER_SX = {
  px: "16px",
  py: "10px",
  display: "flex",
  justifyContent: "flex-end",
} as const;
