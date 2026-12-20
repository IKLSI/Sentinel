import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { FC } from "react";
import { DEMO_PATHS } from "@/components/features/Landing/Demo/constants";
import { DemoDashboard } from "@/components/features/Landing/Demo/DemoDashboard";
import { DemoProject } from "@/components/features/Landing/Demo/DemoProject";
import { DemoShell } from "@/components/features/Landing/Demo/DemoShell";
import { DemoTickets } from "@/components/features/Landing/Demo/DemoTickets";

const rootRoute = createRootRoute({ component: DemoShell });

const pageRoute = (path: string, component: FC) =>
  createRoute({ getParentRoute: () => rootRoute, path, component });

const routeTree = rootRoute.addChildren([
  pageRoute(DEMO_PATHS.dashboard, DemoDashboard),
  pageRoute(DEMO_PATHS.projects, DemoProject),
  pageRoute(DEMO_PATHS.project, DemoProject),
  pageRoute(DEMO_PATHS.tickets, DemoTickets),
  pageRoute(DEMO_PATHS.ticket, DemoTickets),
]);

export const createDemoRouter = (initialPath: string = DEMO_PATHS.dashboard) =>
  createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
    defaultNotFoundComponent: DemoDashboard,
    scrollRestoration: () => false,
  });

export type DemoRouter = ReturnType<typeof createDemoRouter>;
