import Box from "@mui/material/Box";
import type React from "react";
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { ChartCardSkeleton } from "@/components/features/Dashboard/ChartCardSkeleton";
import { ParkHero } from "@/components/features/Dashboard/ParkHero";
import { ProjectsSection } from "@/components/features/Dashboard/ProjectsSection";
import { RecentActivityCard } from "@/components/features/Dashboard/RecentActivityCard";
import { UrgentTicketsCard } from "@/components/features/Dashboard/UrgentTicketsCard";
import {
  DEMO_DASHBOARD,
  DEMO_GRADE_THRESHOLDS,
} from "@/components/features/Landing/Demo/fixtures/dashboard";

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

export const DemoDashboard: React.FC = () => {
  const { t } = useTranslation();
  const stats = DEMO_DASHBOARD;

  return (
    <Box
      sx={{
        height: "100%",
        boxSizing: "border-box",
        p: "16px 20px",
        display: "grid",
        gridTemplateRows: "auto minmax(0, 1fr) minmax(0, 1fr)",
        gap: "14px",
      }}
    >
      <ParkHero overview={stats.overview} />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)",
          gap: "14px",
          minHeight: 0,
        }}
      >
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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "14px",
          minHeight: 0,
        }}
      >
        <ProjectsSection
          projects={stats.projects}
          gradeThresholds={DEMO_GRADE_THRESHOLDS}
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
