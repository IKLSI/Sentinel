import { createFileRoute } from "@tanstack/react-router";
import { projectsQueryOptions } from "@/domains/projects/queries";
import { ProjectsPage } from "@/features/projects/pages/ProjectsPage";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

type ProjectsSearch = { openImport?: boolean };

export const Route = createFileRoute("/_authenticated/projects/")({
  validateSearch: (search: Record<string, unknown>): ProjectsSearch => ({
    openImport: search.openImport === true ? true : undefined,
  }),
  loader: ({ context }) => {
    prefetchIfAuthenticated(context, projectsQueryOptions);
  },
  component: ProjectsPage,
});
