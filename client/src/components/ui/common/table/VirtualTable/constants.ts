import { STICKY_ACTIONS_COLUMN_SX } from "@/components/ui/common/table/stickyActionsColumn";

export const DEFAULT_MIN_WIDTH = "960px";

export const tableSx = {
  tableLayout: "fixed",
  ...STICKY_ACTIONS_COLUMN_SX,
} as const;

export const noResultsSx = {
  padding: "48px 16px",
  textAlign: "center",
  color: "var(--muted)",
  fontSize: "13px",
  borderBottom: "none",
} as const;
