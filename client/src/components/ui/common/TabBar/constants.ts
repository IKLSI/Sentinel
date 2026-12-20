import type { TabBarItem } from "@/components/ui/common/types";
import { tint } from "@/helpers/tint";

export const countSx = (active: boolean, tone: TabBarItem["countTone"]) => {
  const color =
    tone === "danger"
      ? "var(--red)"
      : active
        ? "var(--accent)"
        : "var(--muted2)";
  return {
    minWidth: 20,
    px: "6px",
    borderRadius: "999px",
    fontSize: "11px",
    fontWeight: 700,
    lineHeight: "18px",
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
    color,
    background: tint(color, 10),
  } as const;
};
