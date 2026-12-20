import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import Box from "@mui/material/Box";
import type React from "react";
import { useMemo, useState } from "react";
import { OptionList } from "@/components/ui/forms/FilterBuilder/_components/OptionList";
import { OptionRow } from "@/components/ui/forms/FilterBuilder/_components/OptionRow";
import { PopoverSearch } from "@/components/ui/forms/FilterBuilder/_components/PopoverSearch";
import {
  CHEVRON_SX,
  FIELD_ICON_SX,
  SELECTED_BADGE_SX,
} from "@/components/ui/forms/FilterBuilder/constants";
import type { FieldStepProps } from "@/components/ui/forms/FilterBuilder/types";

export const FieldStep: React.FC<FieldStepProps> = ({
  fields,
  selectedField,
  selectedCount,
  labels,
  onSelect,
}) => {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(
    () =>
      fields.filter((field) =>
        field.label.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [fields, query],
  );

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!matches.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % matches.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + matches.length) % matches.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      onSelect(matches[Math.min(activeIndex, matches.length - 1)].key);
    }
  };

  return (
    <>
      <PopoverSearch
        divider
        placeholder={labels.fieldPlaceholder}
        value={query}
        onChange={(value) => {
          setQuery(value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />

      <OptionList emptyLabel={labels.noField} isEmpty={matches.length === 0}>
        {matches.map((field, index) => {
          const FieldIcon = field.icon;
          return (
            <OptionRow
              key={field.key}
              label={field.label}
              active={index === activeIndex}
              selected={field.key === selectedField}
              leading={FieldIcon && <FieldIcon sx={FIELD_ICON_SX} />}
              trailing={
                field.key === selectedField && selectedCount > 0 ? (
                  <Box component="span" sx={SELECTED_BADGE_SX}>
                    {selectedCount}
                  </Box>
                ) : (
                  <ChevronRightRounded sx={CHEVRON_SX} />
                )
              }
              onClick={() => onSelect(field.key)}
              onMouseEnter={() => setActiveIndex(index)}
            />
          );
        })}
      </OptionList>
    </>
  );
};
