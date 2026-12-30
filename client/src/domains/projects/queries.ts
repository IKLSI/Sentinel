import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { getQueryOptions, useGetQuery } from "@/domains/helpers";
import { useHiddenDeletions } from "@/domains/pendingDeletions";
import { projectKeys } from "@/domains/projects/constants";
import type {
  AvailableRepos,
  Dependency,
  LibraryUpdates,
  ProjectOption,
  ProjectOverview,
  ProjectRepositoryOptions,
  ProjectSearchMatch,
  ProjectSummary,
  ScanProgress,
} from "@/domains/projects/types";

export const projectsQueryOptions = getQueryOptions<ProjectSummary[]>(
  ROUTES_API.api.techHealth.projects.__path,
  projectKeys.list(),
);

export const projectOverviewQueryOptions = (id: string) =>
  getQueryOptions<ProjectOverview>(
    ROUTES_API.api.techHealth.projects[":id"].overview.__path,
    projectKeys.detail(id),
    { id },
  );

export const useProjectsQuery = () => {
  const hiddenIds = useHiddenDeletions();
  return useQuery({
    ...projectsQueryOptions,
    select: useCallback(
      (projects: ProjectSummary[]) =>
        projects.filter((project) => !hiddenIds.has(project.id)),
      [hiddenIds],
    ),
  });
};

export const useProjectSearchQuery = (query: string) =>
  useGetQuery<ProjectSearchMatch[]>(
    ROUTES_API.api.techHealth.projects.search.__path,
    {},
    {
      queryKey: projectKeys.search(query),
      enabled: query.length > 0,
      placeholderData: keepPreviousData,
      retry: false,
    },
    { q: query },
  );

export const useScanProgressQuery = () =>
  useGetQuery<ScanProgress[]>(
    ROUTES_API.api.techHealth.projects.scanProgress.__path,
    {},
    { queryKey: projectKeys.scanProgress() },
  );

export const useProjectOptionsQuery = (enabled = true) =>
  useGetQuery<ProjectOption[]>(
    ROUTES_API.api.techHealth.projects.options.__path,
    {},
    { queryKey: projectKeys.options(), enabled },
  );

export const useProjectOverviewQuery = (id: string | undefined) =>
  useQuery({ ...projectOverviewQueryOptions(id ?? ""), enabled: !!id });

export const useDependenciesWithoutVulnerabilitiesQuery = (id: string) =>
  useGetQuery<Dependency[]>(
    ROUTES_API.api.techHealth.projects[":id"].dependencies
      .withoutVulnerabilities.__path,
    { id },
    { queryKey: projectKeys.dependencies(id) },
  );

export const useLibraryUpdatesQuery = (id: string) =>
  useGetQuery<LibraryUpdates>(
    ROUTES_API.api.techHealth.projects[":id"].libraryUpdates.__path,
    { id },
    { queryKey: projectKeys.libraryUpdates(id) },
  );

export const useAvailableReposQuery = () =>
  useGetQuery<AvailableRepos>(
    ROUTES_API.api.techHealth.projects.availableRepos.__path,
    {},
    { queryKey: projectKeys.availableRepos() },
  );

export const useProjectRepositoryOptionsQuery = (
  id: string,
  branch: string | null,
  enabled: boolean,
) =>
  useGetQuery<ProjectRepositoryOptions>(
    ROUTES_API.api.techHealth.projects[":id"].repositoryOptions.__path,
    { id, branch },
    {
      queryKey: projectKeys.repositoryOptions(id, branch),
      enabled,
      placeholderData: keepPreviousData,
    },
  );
