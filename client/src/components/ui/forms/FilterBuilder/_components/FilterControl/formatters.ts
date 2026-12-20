import { INLINE_VALUES_MAX } from "@/components/ui/forms/FilterBuilder/_components/FilterControl/constants";
import type {
  FilterCriterion,
  FilterFieldDefinition,
} from "@/components/ui/forms/FilterBuilder/types";

export const summaryOf = (
  field: FilterFieldDefinition,
  criterion: FilterCriterion,
) => {
  const selectedLabels = criterion.values.map(
    (value) =>
      field.options.find((option) => option.value === value)?.label ?? value,
  );
  const overflow = selectedLabels.length - INLINE_VALUES_MAX;

  return overflow > 0
    ? `${selectedLabels.slice(0, INLINE_VALUES_MAX).join(", ")} +${overflow}`
    : selectedLabels.join(", ");
};
