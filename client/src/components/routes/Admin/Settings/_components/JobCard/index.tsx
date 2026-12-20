import CheckCircleOutlineRounded from "@mui/icons-material/CheckCircleOutlineRounded";
import ErrorOutlineRounded from "@mui/icons-material/ErrorOutlineRounded";
import PlayArrowOutlined from "@mui/icons-material/PlayArrowOutlined";
import ScheduleRounded from "@mui/icons-material/ScheduleRounded";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/routes/Admin/Settings/_components/JobCard/types";
import {
  JOB_CARD_SX,
  JOB_LAST_RUN_SX,
} from "@/components/routes/Admin/Settings/constants";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { JobState } from "@/enums";
import { formatDateTime } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";
import type { Translate } from "@/types/i18n";

const TITLE_SX = {
  typography: "displayTitle",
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
  typography: "overline",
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
  const { t } = useTranslation();
  const { culture } = useLanguage();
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
