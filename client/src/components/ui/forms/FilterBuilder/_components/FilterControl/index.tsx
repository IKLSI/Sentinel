import CloseRounded from "@mui/icons-material/CloseRounded";
import FilterListRounded from "@mui/icons-material/FilterListRounded";
import KeyboardArrowDownOutlined from "@mui/icons-material/KeyboardArrowDownOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import {
  CLEAR_BUTTON_SX,
  chevronSx,
  DIVIDER_SX,
  emptyTriggerSx,
  FIELD_TRIGGER_SX,
  OVERFLOW_BADGE_SX,
  shellSx,
  VALUES_TRIGGER_SX,
} from "@/components/ui/forms/FilterBuilder/_components/FilterControl/constants";
import { summaryOf } from "@/components/ui/forms/FilterBuilder/_components/FilterControl/formatters";
import type { FilterControlProps } from "@/components/ui/forms/FilterBuilder/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const FilterControl: React.FC<FilterControlProps> = ({
  field,
  criterion,
  labels,
  onEditField,
  onEditValues,
  onClear,
  open,
}) => {
  if (!field || !criterion?.values.length) {
    return (
      <Box sx={shellSx(open, false)}>
        <ButtonBase
          type="button"
          aria-expanded={open}
          onClick={onEditField}
          sx={emptyTriggerSx(open)}
        >
          <FilterListRounded className="filter-icon" />
          {labels.empty}
          <KeyboardArrowDownOutlined sx={chevronSx(open)} />
        </ButtonBase>
      </Box>
    );
  }

  const FieldIcon = field.icon ?? FilterListRounded;
  const summary = summaryOf(field, criterion);

  return (
    <Box sx={shellSx(open, true)}>
      <ButtonBase
        type="button"
        aria-label={labels.edit(field.label)}
        onClick={onEditField}
        sx={FIELD_TRIGGER_SX}
      >
        <FieldIcon className="filter-icon" />
        {field.label}
      </ButtonBase>

      <Box sx={DIVIDER_SX} />

      <ButtonBase
        type="button"
        aria-label={labels.edit(field.label)}
        aria-expanded={open}
        onClick={onEditValues}
        sx={VALUES_TRIGGER_SX}
      >
        <Box component="span" className="values-text" sx={TEXT_ELLIPSIS_SX}>
          {summary.text}
        </Box>
        {summary.overflow > 0 && (
          <Box component="span" sx={OVERFLOW_BADGE_SX}>
            {`+${summary.overflow}`}
          </Box>
        )}
        <KeyboardArrowDownOutlined sx={chevronSx(open)} />
      </ButtonBase>

      <IconButton
        type="button"
        aria-label={labels.remove(field.label)}
        onClick={onClear}
        sx={CLEAR_BUTTON_SX}
      >
        <CloseRounded sx={{ fontSize: 14 }} />
      </IconButton>
    </Box>
  );
};
