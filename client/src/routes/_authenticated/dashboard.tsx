import { createFileRoute } from "@tanstack/react-router";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";
import { dashboardQueryOptions } from "@/domains/dashboard/queries";
import { DashboardPage } from "@/features/dashboard/pages/DashboardPage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => {
    if (!prefetchIfAuthenticated(context, dashboardQueryOptions)) return;
    void import(
      "@/features/dashboard/pages/DashboardPage/components/ScoreTrendCard"
    );
    void import(
      "@/features/dashboard/pages/DashboardPage/components/VulnerabilityFlowCard"
    );
  },
  component: DashboardPage,
});
