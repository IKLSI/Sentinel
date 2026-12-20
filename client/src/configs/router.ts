import { createRouter } from "@tanstack/react-router";
import type { RouterContext } from "@/configs/routerContext";
import { routeTree } from "@/routeTree.gen";

export const router = createRouter({
  routeTree,
  context: {
    auth: { isAuthenticated: false, loading: true, role: null },
  } satisfies RouterContext,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
