import Box from "@mui/material/Box";
import type React from "react";
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { ChartCardSkeleton } from "@/components/features/Dashboard/ChartCardSkeleton";
import {
  DASHBOARD_BOTTOM_ROW_SX,
  DASHBOARD_LAYOUT_SX,
  DASHBOARD_TOP_ROW_SX,
} from "@/components/features/Dashboard/constants";
import { latestScanAt } from "@/components/features/Dashboard/helpers";
import { ParkHero } from "@/components/features/Dashboard/ParkHero";
import { ProjectsSection } from "@/components/features/Dashboard/ProjectsSection";
import { RecentActivityCard } from "@/components/features/Dashboard/RecentActivityCard";
import { UrgentTicketsCard } from "@/components/features/Dashboard/UrgentTicketsCard";
import { DashboardGreeting } from "@/components/routes/App/Dashboard/_components/DashboardGreeting";
import { DashboardSkeleton } from "@/components/routes/App/Dashboard/_components/DashboardSkeleton";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { useDashboard } from "@/domains/dashboard/queries";
import { useScoringModelQuery } from "@/domains/publicScan/queries";
import { useAuth } from "@/hooks/useAuth";
import { useQueryErrorSnackbar } from "@/hooks/useQueryErrorSnackbar";

const ScoreTrendCard = lazy(() =>
  import("@/components/features/Dashboard/ScoreTrendCard").then((m) => ({
    default: m.ScoreTrendCard,
  })),
);

const VulnerabilityFlowCard = lazy(() =>
  import("@/components/features/Dashboard/VulnerabilityFlowCard").then((m) => ({
    default: m.VulnerabilityFlowCard,
  })),
);

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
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
