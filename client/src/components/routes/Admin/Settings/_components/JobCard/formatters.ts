import type { Translate } from "@/types/i18n";

export const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

export const jobStatusLabel = (
  t: Translate,
  state: string | null | undefined,
) => {
  const labelKey = state
    ? `settings.jobs.status.${state.toLowerCase()}`
    : "settings.jobs.status.never_run";
  const translated = t(labelKey);
  return translated === labelKey ? (state ?? "") : translated;
};
