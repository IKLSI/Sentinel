import { createFileRoute } from "@tanstack/react-router";
import { ProjectsPage } from "@/components/routes/App/Projects";
import type { ProjectsSearch } from "@/components/routes/App/Projects/types";
import { projectsQueryOptions } from "@/domains/projects/queries";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

export const Route = createFileRoute("/_authenticated/projects/")({
  validateSearch: (search: Record<string, unknown>): ProjectsSearch => ({
    openImport: search.openImport === true ? true : undefined,
  }),
  loader: ({ context }) => {
    prefetchIfAuthenticated(context, projectsQueryOptions);
  },
  component: ProjectsPage,
});
