export const NO_VALUE = "—";

export const TEXT_ELLIPSIS_SX = {
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
} as const;

export const SUBTLE_SCROLLBAR_SX = {
  "&::-webkit-scrollbar-thumb": { background: "var(--border)" },
  "&:hover::-webkit-scrollbar-thumb": { background: "var(--border2)" },
  "@supports not selector(::-webkit-scrollbar)": {
    scrollbarWidth: "thin",
    scrollbarColor: "var(--border) transparent",
    "&:hover": { scrollbarColor: "var(--border2) transparent" },
  },
} as const;
