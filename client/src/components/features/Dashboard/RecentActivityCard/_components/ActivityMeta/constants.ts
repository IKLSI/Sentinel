import { tint } from "@/helpers/tint";

export const CVSS_DECIMALS = 1;

export const scoreChipSx = (tone: string) =>
  ({
    flexShrink: 0,
    height: "14px",
    px: "5px",
    display: "inline-flex",
    alignItems: "center",
    borderRadius: "4px",
    whiteSpace: "nowrap",
    fontSize: "10px",
    fontWeight: 700,
    color: tone,
    background: tint(tone, 12),
  }) as const;
