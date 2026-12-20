import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import { useMemo, useState } from "react";
import { OptionList } from "@/components/ui/forms/FilterBuilder/_components/OptionList";
import { OptionRow } from "@/components/ui/forms/FilterBuilder/_components/OptionRow";
import { PopoverSearch } from "@/components/ui/forms/FilterBuilder/_components/PopoverSearch";
import {
  BACK_BUTTON_SX,
  FIELD_ICON_SX,
  FOOTER_BUTTON_SX,
  FOOTER_SX,
  HEADER_TITLE_SX,
  OPTION_COUNT_SX,
  SEARCH_MIN_OPTIONS,
  SELECTED_BADGE_SX,
  VALUE_HEADER_SX,
} from "@/components/ui/forms/FilterBuilder/constants";
import type { ValueStepProps } from "@/components/ui/forms/FilterBuilder/types";

export const ValueStep: React.FC<ValueStepProps> = ({
  field,
  values,
  labels,
  onToggle,
  onClear,
  onBack,
}) => {
  const [query, setQuery] = useState("");
  const FieldIcon = field.icon;
  const searchable = field.options.length >= SEARCH_MIN_OPTIONS;

  const matches = useMemo(
    () =>
      field.options.filter((option) =>
        option.label.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [field.options, query],
  );

  return (
    <>
      <Box sx={VALUE_HEADER_SX}>
        {onBack && (
          <IconButton
            type="button"
            aria-label={labels.back}
            onClick={onBack}
            sx={BACK_BUTTON_SX}
          >
            <ArrowBackRounded sx={{ fontSize: 15 }} />
          </IconButton>
        )}
        {FieldIcon && <FieldIcon sx={FIELD_ICON_SX} />}
        <Box component="span" sx={HEADER_TITLE_SX}>
          {field.label}
        </Box>
        {values.length > 0 && (
          <Box component="span" sx={SELECTED_BADGE_SX}>
            {values.length}
          </Box>
        )}
      </Box>

      {searchable && (
        <PopoverSearch
          divider
          placeholder={labels.valuePlaceholder}
          value={query}
          onChange={setQuery}
        />
      )}

      <OptionList
        multiSelectable
        emptyLabel={labels.noValue}
        isEmpty={matches.length === 0}
      >
        {matches.map((option) => (
          <OptionRow
            key={option.value}
            checkbox
            label={option.label}
            selected={values.includes(option.value)}
            trailing={
              option.count !== undefined && (
                <Box component="span" sx={OPTION_COUNT_SX}>
                  {option.count}
                </Box>
              )
            }
            onClick={() => onToggle(option.value)}
          />
        ))}
      </OptionList>

      {values.length > 0 && (
        <Box sx={FOOTER_SX}>
          <ButtonBase type="button" onClick={onClear} sx={FOOTER_BUTTON_SX}>
            {labels.clearSelection}
          </ButtonBase>
        </Box>
      )}
    </>
  );
};
