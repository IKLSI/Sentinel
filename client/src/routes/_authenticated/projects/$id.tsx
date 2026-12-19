import { createFileRoute } from "@tanstack/react-router";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";
import { projectOverviewQueryOptions } from "@/domains/projects/queries";
import { ProjectDetailPage } from "@/features/projects/pages/ProjectDetailPage";
import {
  type ProjectDetailSearch,
  sanitizeProjectDetailSearch,
} from "@/features/projects/pages/ProjectDetailPage/searchParams";

export const Route = createFileRoute("/_authenticated/projects/$id")({
  validateSearch: (search: Record<string, unknown>): ProjectDetailSearch =>
    sanitizeProjectDetailSearch(search),
  loader: ({ context, params }) => {
    prefetchIfAuthenticated(context, projectOverviewQueryOptions(params.id));
  },
  component: ProjectDetailPage,
});
