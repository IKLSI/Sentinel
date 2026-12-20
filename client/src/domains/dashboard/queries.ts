import { useQuery } from "@tanstack/react-query";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { DASHBOARD_QUERY_KEY } from "@/domains/dashboard/constants";
import type { DashboardStats } from "@/domains/dashboard/types";
import { getQueryOptions } from "@/domains/helpers";

export const dashboardQueryOptions = getQueryOptions<DashboardStats>(
  ROUTES_API.api.dashboard.stats.__path,
  DASHBOARD_QUERY_KEY,
);

export const useDashboard = () => useQuery(dashboardQueryOptions);
