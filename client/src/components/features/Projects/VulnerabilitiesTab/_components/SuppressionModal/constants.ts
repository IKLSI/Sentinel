import type { SuppressionFormValues } from "@/components/features/Projects/schemas";
import { SuppressionReason } from "@/enums";

export const DEFAULT_VALUES: SuppressionFormValues = {
  reason: SuppressionReason.NotAffected,
  expiresAt: "",
};
