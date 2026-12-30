import { ROUTES_API } from "@/configs/api-routes.gen";
import { queryClient } from "@/configs/queryClient";
import {
  SURVIVES_PAGE_LEAVE,
  useDeleteMutation,
  usePatchMutation,
  usePostMutation,
  usePutMutation,
} from "@/domains/helpers";
import { projectKeys } from "@/domains/projects/constants";
import type {
  ImportProjects,
  Project,
  ProjectBadge,
  ProjectScanSettings,
  ProjectSummary,
  Remediation,
  StartLibraryUpdate,
  SuppressVulnerability,
  TeamsWebhookStatus,
  UpdateProject,
  UpdateTeamsWebhook,
  VulnerabilitySuppression,
} from "@/domains/projects/types";
import type { ScanFrequency } from "@/enums";

const updateCachedProjects = (
  update: (projects: ProjectSummary[]) => ProjectSummary[],
) =>
  queryClient.setQueryData<ProjectSummary[]>(projectKeys.list(), (previous) =>
    update(previous ?? []),
  );

export const useImportProjectsMutation = () =>
  usePostMutation<Project[], Project[], { data: ImportProjects }>(
    ROUTES_API.api.techHealth.projects.import.__path,
  );

export const useDeleteProjectMutation = () =>
  useDeleteMutation<void, void, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].__path,
    { axiosOptions: SURVIVES_PAGE_LEAVE },
  );

const refreshScanProgress = () =>
  queryClient.invalidateQueries({ queryKey: projectKeys.scanProgress() });

export const useScanProjectMutation = () =>
  usePostMutation<void, void, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].scan.__path,
    { onSuccess: refreshScanProgress },
  );

export const useCancelProjectScanMutation = () =>
  useDeleteMutation<void, void, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].scan.__path,
    { onSuccess: refreshScanProgress },
  );

export const useUpdateProjectSettingsMutation = () =>
  usePatchMutation<
    ProjectScanSettings,
    ProjectScanSettings,
    { id: string; data: UpdateProject & { scanFrequency: ScanFrequency } }
  >(ROUTES_API.api.techHealth.projects[":id"].__path, {
    onSuccess: (result, { id }) =>
      updateCachedProjects((projects) =>
        projects.map((project) =>
          project.id === id
            ? {
                ...project,
                scanFrequency: result.scanFrequency,
                branch: result.branch,
                rootPath: result.rootPath,
              }
            : project,
        ),
      ),
  });

export const useUpdateTeamsWebhookMutation = () =>
  usePutMutation<
    TeamsWebhookStatus,
    TeamsWebhookStatus,
    { id: string; data: UpdateTeamsWebhook }
  >(ROUTES_API.api.techHealth.projects[":id"].teamsWebhook.__path, {
    onSuccess: (result, { id }) =>
      updateCachedProjects((projects) =>
        projects.map((project) =>
          project.id === id
            ? { ...project, teamsWebhookConfigured: result.configured }
            : project,
        ),
      ),
  });

export const useTestTeamsWebhookMutation = () =>
  usePostMutation<void, void, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].teamsWebhook.test.__path,
  );

export const useSuppressVulnerabilityMutation = () =>
  usePostMutation<
    VulnerabilitySuppression,
    VulnerabilitySuppression,
    { id: string; data: SuppressVulnerability }
  >(ROUTES_API.api.techHealth.projects[":id"].suppressions.__path);

export const useRemoveSuppressionMutation = () =>
  useDeleteMutation<void, void, { id: string; suppressionId: string }>(
    ROUTES_API.api.techHealth.projects[":id"].suppressions[":suppressionId"]
      .__path,
  );

export const useStartRemediationMutation = () =>
  usePostMutation<Remediation, Remediation, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].remediations.__path,
  );

export const useStartLibraryUpdateMutation = () =>
  usePostMutation<
    Remediation,
    Remediation,
    { id: string; data: StartLibraryUpdate }
  >(ROUTES_API.api.techHealth.projects[":id"].libraryUpdates.__path);

export const useEnableProjectBadgeMutation = () =>
  usePostMutation<ProjectBadge, ProjectBadge, { id: string }>(
    ROUTES_API.api.techHealth.projects[":id"].badge.__path,
  );
