import type React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import PlayArrowOutlined from "@mui/icons-material/PlayArrowOutlined";
import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { type Translate, useI18n } from "@/contexts/I18nContext";
import type { RecurringJobStatus } from "@/domains/jobs/types";
import { JobState } from "@/enums";
import { formatDateTime } from "@/formatters/date";
import {
  JOB_CARD_SX,
  JOB_LAST_RUN_SX,
} from "@/features/settings/pages/SettingsPage/constants";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", var(--font-ui), sans-serif';

const TITLE_SX = {
  fontFamily: DISPLAY_FONT,
  fontSize: "15.5px",
  fontWeight: 650,
  letterSpacing: "-0.02em",
  lineHeight: 1.25,
  color: "var(--text)",
} as const;

const DESCRIPTION_SX = {
  mt: "4px",
  fontSize: "12.5px",
  lineHeight: 1.5,
  color: "var(--muted2)",
} as const;

const LAST_RUN_LABEL_SX = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

const LAST_RUN_VALUE_SX = {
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

interface Props {
  job: RecurringJobStatus;
  name: string;
  description?: string;
  onTrigger: () => void;
  triggering?: boolean;
}

const STATE_VISUALS: Partial<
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

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

const stateVisual = (state: string | null | undefined) =>
  state ? STATE_VISUALS[capitalize(state) as JobState] : undefined;

const jobStatusLabel = (t: Translate, state: string | null | undefined) => {
  const labelKey = state
    ? `settings.jobs.status.${state.toLowerCase()}`
    : "settings.jobs.status.never_run";
  const translated = t(labelKey);
  return translated === labelKey ? (state ?? "") : translated;
};

export const JobCard: React.FC<Props> = ({
  job,
  name,
  description,
  onTrigger,
  triggering = false,
}) => {
  const { t, culture } = useI18n();
  const visual = stateVisual(job.lastJobState);
  const statusLabel = jobStatusLabel(t, job.lastJobState);
  const statusTooltip = job.error
    ? `${statusLabel} : ${job.error}`
    : statusLabel;

  return (
    <Box sx={JOB_CARD_SX}>
      <Box>
        <Box sx={TITLE_SX}>{name}</Box>
        {description && <Box sx={DESCRIPTION_SX}>{description}</Box>}
      </Box>

      <Box sx={JOB_LAST_RUN_SX}>
        <Box sx={LAST_RUN_LABEL_SX}>{t("settings.jobs.col_last_run")}</Box>
        <Box sx={LAST_RUN_VALUE_SX}>
          {visual && (
            <AppTooltip title={statusTooltip}>
              <Box
                component="span"
                tabIndex={0}
                aria-label={statusTooltip}
                sx={{ display: "inline-flex", color: visual.color }}
              >
                {visual.icon}
              </Box>
            </AppTooltip>
          )}
          {job.lastExecution ? (
            formatDateTime(job.lastExecution, culture)
          ) : (
            <Box
              component="span"
              sx={{ color: "var(--muted)", fontWeight: 500 }}
            >
              {statusLabel}
            </Box>
          )}
        </Box>
      </Box>

      <Button
        variant="contained"
        fullWidth
        onClick={onTrigger}
        disabled={triggering}
        startIcon={
          triggering ? (
            <CircularProgress size={12} sx={{ color: "inherit" }} />
          ) : (
            <PlayArrowOutlined sx={{ fontSize: 17 }} />
          )
        }
        sx={{ height: "38px" }}
      >
        {t("settings.jobs.trigger")}
      </Button>
    </Box>
  );
};
