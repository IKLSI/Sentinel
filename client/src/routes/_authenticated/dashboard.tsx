import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/routes/App/Dashboard";
import { hasPersistedSession } from "@/configs/session";
import { dashboardQueryOptions } from "@/domains/dashboard/queries";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

export const Route = createFileRoute("/_authenticated/dashboard")({
  loader: ({ context }) => {
    if (!context.auth.isAuthenticated && !hasPersistedSession()) return;
    void import("@/components/features/Dashboard/ScoreTrendCard");
    void import("@/components/features/Dashboard/VulnerabilityFlowCard");
    prefetchIfAuthenticated(context, dashboardQueryOptions);
  },
  component: DashboardPage,
});
