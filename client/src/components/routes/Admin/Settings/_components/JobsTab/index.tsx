import AutoModeOutlined from "@mui/icons-material/AutoModeOutlined";
import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import { useTranslation } from "react-i18next";
import { JobCard } from "@/components/routes/Admin/Settings/_components/JobCard";
import {
  SKELETON_CARDS,
  TECH_HEALTH_SCAN_JOB_ID,
} from "@/components/routes/Admin/Settings/_components/JobsTab/constants";
import {
  JOB_CARD_SX,
  JOBS_GRID_SX,
} from "@/components/routes/Admin/Settings/constants";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { titleWidthAt } from "@/components/ui/common/feedback/skeletonShapes";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useTriggerTechHealthScanMutation } from "@/domains/jobs/mutations";
import { useRecurringJobsQuery } from "@/domains/jobs/queries";
import { PANEL_SX } from "@/helpers/cardSx";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

export const JobsTab: React.FC = () => {
  const { popSnackbar } = useSnackbar();
  const { t } = useTranslation();
  const onTriggerError = useApiErrorSnackbar("settings.jobs.trigger_error");

  const jobsQuery = useRecurringJobsQuery();
  const jobs = (jobsQuery.data ?? []).filter(
    (job) => job.id === TECH_HEALTH_SCAN_JOB_ID,
  );
  const loading = jobsQuery.isLoading;
  const triggerScan = useTriggerTechHealthScanMutation();

  const handleTrigger = () => {
    triggerScan.mutate(
      {},
      {
        onSuccess: () =>
          popSnackbar(t("settings.jobs.trigger_success"), "success"),
        onError: onTriggerError,
      },
    );
  };

  const jobName = (id: string) => {
    const key = `settings.jobs.job.${id}`;
    const val = t(key);
    return val === key ? id : val;
  };

  const jobDescription = (id: string) => {
    const key = `settings.jobs.description.${id}`;
    const val = t(key);
    return val === key ? undefined : val;
  };

  if (loading)
    return (
      <LoadingRegion label={t("settings.jobs.loading")}>
        <Box sx={JOBS_GRID_SX}>
          {SKELETON_CARDS.map((position) => (
            <Box key={position} sx={JOB_CARD_SX}>
              <Box
                sx={{ display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <Skeleton
                  variant="rounded"
                  width={titleWidthAt(position)}
                  height={16}
                />
                <Skeleton variant="rounded" width="90%" height={12} />
              </Box>
              <Skeleton variant="rounded" height={40} />
              <Skeleton variant="rounded" height={38} />
            </Box>
          ))}
        </Box>
      </LoadingRegion>
    );

  if (jobs.length === 0)
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          ...PANEL_SX,
        }}
      >
        <EmptyState
          icon={AutoModeOutlined}
          title={t("settings.jobs.empty")}
          subtitle={t("settings.jobs.empty_subtitle")}
          sx={{ flex: 1 }}
        />
      </Box>
    );

  return (
    <Box
      sx={{
        flex: 1,
        overflow: "auto",
        opacity: jobsQuery.isFetching ? 0.6 : 1,
        transition: "opacity 0.15s",
      }}
    >
      <Box sx={JOBS_GRID_SX}>
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            name={jobName(job.id)}
            description={jobDescription(job.id)}
            onTrigger={handleTrigger}
            triggering={triggerScan.isPending}
          />
        ))}
      </Box>
    </Box>
  );
};
