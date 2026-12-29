import { createRouter } from "@tanstack/react-router";
import { RouteErrorPage } from "@/components/ui/common/feedback/RouteErrorPage";
import type { RouterContext } from "@/configs/routerContext";
import { routeTree } from "@/routeTree.gen";

export const router = createRouter({
  routeTree,
  context: {
    auth: { isAuthenticated: false, loading: true, role: null },
  } satisfies RouterContext,
  defaultPreload: "intent",
  defaultErrorComponent: RouteErrorPage,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
