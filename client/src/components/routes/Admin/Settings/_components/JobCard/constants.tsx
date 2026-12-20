import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import type React from "react";
import { JobState } from "@/enums";

export const STATE_VISUALS: Partial<
  Record<JobState, { icon: React.ReactElement; color: string }>
> = {
  [JobState.Succeeded]: {
    icon: <CheckCircleOutlineRounded />,
    color: "var(--green)",
  },
  [JobState.Failed]: { icon: <ErrorOutlineRounded />, color: "var(--red)" },
  [JobState.Processing]: { icon: <ScheduleRounded />, color: "var(--accent)" },
  [JobState.Enqueued]: { icon: <ScheduleRounded />, color: "var(--yellow)" },
};

export const TITLE_SX = {
  typography: "displayTitle",
  lineHeight: 1.25,
  color: "var(--text)",
} as const;

export const DESCRIPTION_SX = {
  mt: "4px",
  fontSize: "12.5px",
  lineHeight: 1.5,
  color: "var(--muted2)",
} as const;

export const LAST_RUN_LABEL_SX = {
  typography: "overline",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

export const LAST_RUN_VALUE_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  minWidth: 0,
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text)",
  fontVariantNumeric: "tabular-nums",
  "& svg": { fontSize: 16, flexShrink: 0 },
} as const;
