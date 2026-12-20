import type { CellAlign } from "@/components/ui/common/table/VirtualTable/types";

export const JUSTIFY_BY_ALIGN: Record<CellAlign, string> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

export const IDLE_ARROW_OPACITY = 0.45;

export const ARROW_CLASS = "SortableTh-arrow";

export const SORTABLE_LABEL_SX = {
  textAlign: "inherit",
  transition: "color 0.12s",
  "&:hover": { color: "var(--text-secondary)" },
  "&:focus-visible": { color: "var(--accent)" },
} as const;
