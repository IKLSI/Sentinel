import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import { tint } from "@/helpers/tint";

interface SegmentedFilterOption<TKey extends string> {
  key: TKey;
  label: string;
  count: number;
  tone?: string;
}

interface Props<TKey extends string> {
  label: string;
  options: SegmentedFilterOption<TKey>[];
  value: TKey;
  onChange: (key: TKey) => void;
  size?: "medium" | "small";
}

const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  gap: "2px",
  p: "3px",
  borderRadius: "10px",
  background: "var(--s2)",
  boxShadow: "inset 0 0 0 1px var(--border)",
  overflowX: "auto",
  scrollbarWidth: "none",
} as const;

const OPTION_SX = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "7px",
  height: "28px",
  px: "11px",
  borderRadius: "8px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--muted2)",
  whiteSpace: "nowrap",
  transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
  "&:hover": { color: "var(--text)" },
  "&[aria-pressed='true']": {
    background: "var(--s1)",
    color: "var(--text)",
    boxShadow: `0 1px 3px ${tint("var(--text)", 10)}, 0 0 0 1px var(--border)`,
  },
  "&:focus-visible": {
    outline: "2px solid var(--accent)",
    outlineOffset: "1px",
  },
} as const;

const COUNT_SX = {
  minWidth: 18,
  height: 18,
  px: "5px",
  display: "grid",
  placeItems: "center",
  borderRadius: "6px",
  fontSize: "11px",
  fontWeight: 700,
  color: "var(--muted2)",
  background: tint("var(--muted)", 14),
  fontVariantNumeric: "tabular-nums",
} as const;

const SMALL_OPTION_SX = {
  gap: "5px",
  height: "22px",
  px: "7px",
  borderRadius: "6px",
  fontSize: "11.5px",
  "& .segment-count": {
    minWidth: 15,
    height: 15,
    px: "4px",
    borderRadius: "5px",
    fontSize: "10.5px",
  },
} as const;

const optionSx = (tone: string | undefined, size: "medium" | "small") =>
  ({
    ...OPTION_SX,
    ...(size === "small" && SMALL_OPTION_SX),
    ...(tone && {
      "& .segment-count": {
        ...(size === "small" && SMALL_OPTION_SX["& .segment-count"]),
        color: tone,
        background: tint(tone, 13),
      },
      "&:hover": { color: tone },
      "&[aria-pressed='true']": {
        color: tone,
        background: `color-mix(in srgb, ${tone} 10%, var(--s1))`,
        boxShadow: `0 0 0 1px ${tint(tone, 30)}, 0 1px 3px ${tint(tone, 18)}`,
      },
    }),
  }) as const;

export const SegmentedFilter = <TKey extends string>({
  label,
  options,
  value,
  onChange,
  size = "medium",
}: Props<TKey>): React.ReactElement => (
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
