import CloseOutlined from "@mui/icons-material/CloseOutlined";
import FilterListRounded from "@mui/icons-material/FilterListRounded";
import KeyboardArrowDownOutlined from "@mui/icons-material/KeyboardArrowDownOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import {
  chevronSx,
  segmentSx,
  shellSx,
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
