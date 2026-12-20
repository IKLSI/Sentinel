import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import {
  COUNT_SX,
  optionSx,
  ROOT_SX,
} from "@/components/ui/common/SegmentedFilter/constants";
import type { SegmentedFilterProps } from "@/components/ui/common/types";

export const SegmentedFilter = <TKey extends string>({
  label,
  options,
  value,
  onChange,
  size = "medium",
}: SegmentedFilterProps<TKey>): React.ReactElement => (
  <Box role="group" aria-label={label} sx={ROOT_SX}>
    {options.map((option) => (
      <ButtonBase
        key={option.key}
        aria-pressed={value === option.key}
        onClick={() => onChange(option.key)}
        sx={optionSx(option.tone, size)}
      >
        {option.label}
        <Box component="span" className="segment-count" sx={COUNT_SX}>
          {option.count}
        </Box>
      </ButtonBase>
    ))}
  </Box>
);
