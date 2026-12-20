import PlayArrowOutlined from "@mui/icons-material/PlayArrowOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  DESCRIPTION_SX,
  LAST_RUN_LABEL_SX,
  LAST_RUN_VALUE_SX,
  TITLE_SX,
} from "@/components/routes/Admin/Settings/_components/JobCard/constants";
import { jobStatusLabel } from "@/components/routes/Admin/Settings/_components/JobCard/formatters";
import { stateVisual } from "@/components/routes/Admin/Settings/_components/JobCard/helpers";
import type { Props } from "@/components/routes/Admin/Settings/_components/JobCard/types";
import {
  JOB_CARD_SX,
  JOB_LAST_RUN_SX,
} from "@/components/routes/Admin/Settings/constants";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { formatDateTime } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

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
