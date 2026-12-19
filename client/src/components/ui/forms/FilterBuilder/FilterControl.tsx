import type React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ButtonBase from "@mui/material/ButtonBase";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import FilterListRounded from "@mui/icons-material/FilterListRounded";
import KeyboardArrowDownOutlined from "@mui/icons-material/KeyboardArrowDownOutlined";
import type {
  FilterBuilderLabels,
  FilterCriterion,
  FilterFieldDefinition,
} from "@/components/ui/forms/FilterBuilder/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";

interface Props {
  field: FilterFieldDefinition | null;
  criterion: FilterCriterion | null;
  labels: FilterBuilderLabels;
  onEditField: () => void;
  onEditValues: () => void;
  onClear: () => void;
  open: boolean;
}

const INLINE_VALUES_MAX = 2;

const segmentSx = {
  font: "inherit",
  textAlign: "inherit",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  alignSelf: "stretch",
  px: "11px",
  fontSize: "13px",
  lineHeight: "16px",
  transition: "background 0.15s, color 0.15s",
  "&:focus-visible": {
    background: "color-mix(in srgb, var(--accent) 8%, transparent)",
  },
};

const shellSx = (open: boolean, active: boolean) => ({
  display: "inline-flex",
  alignItems: "center",
  maxWidth: "100%",
  height: "34px",
  flexShrink: 0,
  borderRadius: "10px",
  overflow: "hidden",
  background: active
    ? "color-mix(in srgb, var(--accent) 7%, var(--s1))"
    : "var(--s1)",
  border: "1px solid",
  borderColor:
    open || active
      ? "color-mix(in srgb, var(--accent) 45%, var(--border))"
      : "var(--border)",
  boxShadow: open
    ? "0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent)"
    : "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  transition: "border-color 0.15s, box-shadow 0.15s, background 0.15s",
  "&:hover": {
    borderColor:
      open || active
        ? "color-mix(in srgb, var(--accent) 45%, var(--border))"
        : "var(--border2)",
  },
});

const chevronSx = (open: boolean) => ({
  fontSize: 16,
  flexShrink: 0,
  opacity: 0.7,
  transform: open ? "rotate(180deg)" : "none",
  transition: "transform 0.15s",
});

const summaryOf = (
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

export const FilterControl: React.FC<Props> = ({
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
          sx={{
            ...segmentSx,
            gap: "7px",
            pr: "8px",
            color: open ? "var(--accent)" : "var(--text-secondary)",
            fontWeight: 600,
            "&:hover": { color: "var(--accent)" },
          }}
        >
          <FilterListRounded sx={{ fontSize: 17 }} />
          {labels.empty}
          <KeyboardArrowDownOutlined sx={chevronSx(open)} />
        </ButtonBase>
      </Box>
    );
  }

  return (
    <Box sx={shellSx(open, true)}>
      <ButtonBase
        type="button"
        aria-label={labels.edit(field.label)}
        onClick={onEditField}
        sx={{
          ...segmentSx,
          pr: 0,
          flexShrink: 0,
          gap: "7px",
          fontWeight: 500,
          color: "var(--muted2)",
          "&:hover": { color: "var(--accent)" },
        }}
      >
        <FilterListRounded sx={{ fontSize: 17, color: "var(--accent)" }} />
        {`${field.label} :`}
      </ButtonBase>

      <ButtonBase
        type="button"
        aria-label={labels.edit(field.label)}
        onClick={onEditValues}
        sx={{
          ...segmentSx,
          pl: "5px",
          pr: "6px",
          gap: "4px",
          minWidth: 0,
          color: "var(--accent)",
          fontWeight: 650,
        }}
      >
        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
          {summaryOf(field, criterion)}
        </Box>
        <KeyboardArrowDownOutlined sx={chevronSx(open)} />
      </ButtonBase>

      <IconButton
        type="button"
        aria-label={labels.remove(field.label)}
        onClick={onClear}
        sx={{
          ...segmentSx,
          p: 0,
          borderRadius: 0,
          width: "30px",
          flexShrink: 0,
          justifyContent: "center",
          color: "var(--muted2)",
          borderLeft:
            "1px solid color-mix(in srgb, var(--accent) 20%, transparent)",
          "&:hover": {
            background: "color-mix(in srgb, var(--accent) 10%, transparent)",
            color: "var(--accent)",
          },
        }}
      >
        <CloseOutlined sx={{ fontSize: 13 }} />
      </IconButton>
    </Box>
  );
};
