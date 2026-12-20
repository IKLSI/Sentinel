import Box from "@mui/material/Box";
import type React from "react";
import { lazy, Suspense } from "react";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { useI18n } from "@/contexts/I18nContext";
import { useDashboard } from "@/domains/dashboard/queries";
import { useScoringModelQuery } from "@/domains/publicScan/queries";
import { ChartCardSkeleton } from "@/features/dashboard/pages/DashboardPage/components/ChartCardSkeleton";
import { DashboardGreeting } from "@/features/dashboard/pages/DashboardPage/components/DashboardGreeting";
import { DashboardSkeleton } from "@/features/dashboard/pages/DashboardPage/components/DashboardSkeleton";
import { ParkHero } from "@/features/dashboard/pages/DashboardPage/components/ParkHero";
import { ProjectsSection } from "@/features/dashboard/pages/DashboardPage/components/ProjectsSection";
import { RecentActivityCard } from "@/features/dashboard/pages/DashboardPage/components/RecentActivityCard";
import { UrgentTicketsCard } from "@/features/dashboard/pages/DashboardPage/components/UrgentTicketsCard";
import {
  DASHBOARD_BOTTOM_ROW_SX,
  DASHBOARD_LAYOUT_SX,
  DASHBOARD_TOP_ROW_SX,
} from "@/features/dashboard/pages/DashboardPage/constants";
import { latestScanAt } from "@/features/dashboard/pages/DashboardPage/helpers";
import { useAuth } from "@/hooks/useAuth";
import { useQueryErrorSnackbar } from "@/hooks/useQueryErrorSnackbar";

const ScoreTrendCard = lazy(() =>
  import(
    "@/features/dashboard/pages/DashboardPage/components/ScoreTrendCard"
  ).then((m) => ({ default: m.ScoreTrendCard })),
);

const VulnerabilityFlowCard = lazy(() =>
  import(
    "@/features/dashboard/pages/DashboardPage/components/VulnerabilityFlowCard"
  ).then((m) => ({ default: m.VulnerabilityFlowCard })),
);

export const DashboardPage: React.FC = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const { data: stats, error, isLoading, isFetching, refetch } = useDashboard();
  const { data: scoringModel } = useScoringModelQuery();

  useQueryErrorSnackbar(!!error && !!stats, "dashboard.toast.stats_load_error");

  if (isLoading) return <DashboardSkeleton />;

  if (!stats) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100vh",
        }}
      >
        <LoadErrorState onRetry={() => refetch()} retrying={isFetching} />
      </Box>
    );
  }

  return (
    <Box sx={DASHBOARD_LAYOUT_SX}>
      <DashboardGreeting
        firstName={user?.firstName ?? ""}
        lastScanAt={latestScanAt(stats.projects) ?? null}
      />
      <ParkHero overview={stats.overview} />

      <Box sx={DASHBOARD_TOP_ROW_SX}>
        <Suspense
          fallback={
            <ChartCardSkeleton
              title={t("dashboard.trend.title")}
              variant="trend"
            />
          }
        >
          <ScoreTrendCard history={stats.scoreHistory} />
        </Suspense>
        <UrgentTicketsCard tickets={stats.urgentTickets} />
      </Box>

      <Box sx={DASHBOARD_BOTTOM_ROW_SX}>
        <ProjectsSection
          projects={stats.projects}
          gradeThresholds={
            scoringModel?.grades
              .map((grade) => grade.minScore)
              .filter((minScore) => minScore > 0) ?? []
          }
        />
        <Suspense
          fallback={
            <ChartCardSkeleton
              title={t("dashboard.flow.title")}
              variant="flow"
            />
          }
        >
          <VulnerabilityFlowCard flow={stats.vulnerabilityFlow} />
        </Suspense>
        <RecentActivityCard activity={stats.recentActivity} />
      </Box>
    </Box>
  );
};
