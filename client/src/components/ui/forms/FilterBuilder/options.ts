import type { FilterFieldDefinition } from "@/components/ui/forms/FilterBuilder/types";
import type { Translate } from "@/contexts/I18nContext";

type OptionLabel = string | { labelKey: string };

export const labelledOptions = <T extends string>(
  t: Translate,
  values: readonly T[],
  labels: Record<T, OptionLabel>,
): FilterFieldDefinition["options"] =>
  values.map((value) => {
    const label = labels[value];
    return {
      value,
      label: t(typeof label === "string" ? label : label.labelKey),
    };
  });
