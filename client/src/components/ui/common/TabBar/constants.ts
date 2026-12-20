import type { TabBarItem } from "@/components/ui/common/types";

export const tabListSx = {
  display: "inline-flex",
  alignSelf: "flex-start",
  alignItems: "center",
  gap: "2px",
  p: "4px",
  maxWidth: "100%",
  overflowX: "auto",
  flexShrink: 0,
  background: "var(--s1)",
  border: "1px solid var(--border)",
  borderRadius: "var(--r)",
  boxShadow: "var(--sh-1)",
} as const;

export const tabSx = (active: boolean) =>
  ({
    font: "inherit",
    textAlign: "inherit",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    px: "12px",
    py: "7px",
    typography: "label",
    whiteSpace: "nowrap",
    borderRadius: "var(--r-sm)",
    color: active ? "var(--accent)" : "var(--muted2)",
    background: active ? "var(--accent-subtle)" : "transparent",
    boxShadow: active ? "inset 0 0 0 1px var(--accent-border)" : "none",
    transition: "background 0.15s, color 0.15s, box-shadow 0.15s",
    "&:hover": active ? {} : { color: "var(--text)", background: "var(--s2)" },
    "&.Mui-focusVisible": { outline: "2px solid var(--accent-border)" },
  }) as const;

export const tabIconSx = (active: boolean) =>
  ({
    display: "flex",
    color: active ? "var(--accent)" : "var(--muted)",
    transition: "color 0.15s",
  }) as const;

export const countSx = (active: boolean, tone: TabBarItem["countTone"]) =>
  ({
    fontSize: "11.5px",
    fontWeight: 700,
    fontVariantNumeric: "tabular-nums",
    color:
      tone === "danger"
        ? "var(--red)"
        : active
          ? "var(--accent)"
          : "var(--muted)",
  }) as const;
