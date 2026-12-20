import { RUNTIME_STATUSES } from "@/components/features/Landing/constants";

const ENDED_PATTERN =
  "repeating-linear-gradient(-45deg, var(--danger-tint) 0 5px, var(--danger-soft) 5px 10px)";

export const SPAN_BACKGROUNDS: Record<string, string> = {
  [RUNTIME_STATUSES.supported]: "var(--indigo-200)",
  [RUNTIME_STATUSES.approaching]: "var(--warning-tint)",
  [RUNTIME_STATUSES.ended]: ENDED_PATTERN,
  [RUNTIME_STATUSES.unknown]: "var(--line)",
};

export const STATUS_COLORS: Record<string, string> = {
  [RUNTIME_STATUSES.supported]: "var(--ink-2)",
  [RUNTIME_STATUSES.approaching]: "var(--warning)",
  [RUNTIME_STATUSES.ended]: "var(--danger)",
  [RUNTIME_STATUSES.unknown]: "var(--ink-3)",
};

export const TIMELINE_LEGEND = [
  { key: "supported", background: "var(--indigo-200)" },
  { key: "approaching", background: "var(--warning-tint)" },
  {
    key: "ended",
    background:
      "repeating-linear-gradient(-45deg, var(--danger-tint) 0 3px, var(--danger-soft) 3px 6px)",
  },
] as const;

export const TIMELINE_ROW_GRID_SX = {
  display: "grid",
  gridTemplateColumns: "132px minmax(0,1fr) 200px",
  gap: "20px",
  alignItems: "center",
  "@media (max-width:760px)": {
    gridTemplateColumns: "84px minmax(0,1fr)",
    gap: "10px",
  },
} as const;
