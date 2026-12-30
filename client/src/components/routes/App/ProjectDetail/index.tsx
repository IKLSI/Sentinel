import GppBadOutlined from "@mui/icons-material/GppBadOutlined";
import InventoryOutlined from "@mui/icons-material/InventoryOutlined";
import RocketLaunchOutlined from "@mui/icons-material/RocketLaunchOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import Box from "@mui/material/Box";
import { getRouteApi } from "@tanstack/react-router";
import type React from "react";
import { useMemo, useTransition } from "react";
import { useTranslation } from "react-i18next";
import { DeploymentsTab } from "@/components/features/Deployments/DeploymentsTab";
import { toVulnerabilityRows } from "@/components/features/Projects/filters";
import { FindingActionsProvider } from "@/components/features/Projects/findingActions";
import { ProjectHeaderCard } from "@/components/features/Projects/ProjectHeaderCard";
import { RuntimesTab } from "@/components/features/Projects/RuntimesTab";
import { VulnerabilitiesTab } from "@/components/features/Projects/VulnerabilitiesTab";
import { PageContainer } from "@/components/layout/PageContainer";
import { LibraryUpdateAction } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateAction";
import { ProjectActions } from "@/components/routes/App/ProjectDetail/_components/ProjectActions";
import { ProjectDependencies } from "@/components/routes/App/ProjectDetail/_components/ProjectDependencies";
import { ProjectDetailSkeleton } from "@/components/routes/App/ProjectDetail/_components/ProjectDetailSkeleton";
import { RemediateAllAction } from "@/components/routes/App/ProjectDetail/_components/RemediateAllAction";
import { useRescanProject } from "@/components/routes/App/ProjectDetail/hooks";
import { ProjectTab } from "@/components/routes/App/ProjectDetail/searchParams";
import { QueryErrorState } from "@/components/ui/common/feedback/QueryErrorState";
import { TabBar } from "@/components/ui/common/TabBar";
import type { TabBarItem } from "@/components/ui/common/types";
import { ROUTES } from "@/constants/routes";
import { useProjectOverviewQuery } from "@/domains/projects/queries";

const routeApi = getRouteApi("/_authenticated/projects/$id");

export const ProjectDetailPage: React.FC = () => {
  const { id } = routeApi.useParams();
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const { t } = useTranslation();

  const [, startTransition] = useTransition();

  const projectQuery = useProjectOverviewQuery(id);
  const project = projectQuery.data ?? null;

  const { rescan, rescanning } = useRescanProject(id, project?.name ?? "");

  const allVulns = useMemo(
    () => toVulnerabilityRows(project?.vulnerableDependencies ?? []),
    [project],
  );

  if (projectQuery.isLoading) return <ProjectDetailSkeleton />;
  if (!project)
    return (
      <PageContainer>
        <QueryErrorState
          error={projectQuery.error}
          onRetry={() => void projectQuery.refetch()}
          retrying={projectQuery.isFetching}
          notFound={{
            title: t("tech_health.detail.not_found_title"),
            subtitle: t("tech_health.detail.not_found_subtitle"),
            backTo: ROUTES.PROJECTS,
            backLabel: t("tech_health.detail.back_to_list"),
          }}
        />
      </PageContainer>
    );

  const eolRuntimes = project.runtimes.filter((r) => r.isEol).length;

  const tabDefs: (TabBarItem & { tab: ProjectTab })[] = [
    {
      tab: ProjectTab.Vulnerabilities,
      icon: <GppBadOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.vulnerabilities"),
      count: allVulns.length,
      countTone: allVulns.length > 0 ? "danger" : "neutral",
    },
    {
      tab: ProjectTab.Dependencies,
      icon: <InventoryOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.dependencies"),
      count: project.totalDependencies,
    },
    {
      tab: ProjectTab.Runtimes,
      icon: <StorageOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.runtimes"),
      count: project.runtimes.length,
      countTone: eolRuntimes > 0 ? "danger" : "neutral",
    },
    ...(project.repositoryUrl
      ? [
          {
            tab: ProjectTab.Deployments,
            icon: <RocketLaunchOutlined sx={{ fontSize: 16 }} />,
            label: t("tech_health.tab.deployments"),
          },
        ]
      : []),
  ];
  const activeTab =
    tabDefs.find((def) => def.tab === search.tab)?.tab ??
    ProjectTab.Vulnerabilities;

  return (
    <PageContainer>
      <ProjectHeaderCard
        project={project}
        eolRuntimes={eolRuntimes}
        action={<ProjectActions projectId={project.id} />}
        onRescan={rescan}
        rescanning={rescanning}
      />

      <TabBar
        tabs={tabDefs}
        active={tabDefs.findIndex((def) => def.tab === activeTab)}
        onChange={(index) => {
          startTransition(() =>
            navigate({
              search: (previous) => ({ ...previous, tab: tabDefs[index]?.tab }),
              replace: true,
            }),
          );
        }}
      />

      <FindingActionsProvider projectId={project.id}>
        <Box
          sx={{
            flex: "1 1 auto",
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            pt: "20px",
          }}
        >
          {activeTab === ProjectTab.Vulnerabilities && (
            <VulnerabilitiesTab
              vulns={allVulns}
              scanFailed={Boolean(project.lastScanError)}
              remediation={
                <RemediateAllAction
                  projectId={project.id}
                  remediationAvailable={project.remediationAvailable}
                  remediableVulnerabilities={project.remediableVulnerabilities}
                  includesMajorUpgrade={project.remediationIncludesMajorUpgrade}
                  remediation={project.remediation}
                />
              }
            />
          )}
          {activeTab === ProjectTab.Dependencies && (
            <>
              <LibraryUpdateAction projectId={project.id} />
              <ProjectDependencies
                projectId={project.id}
                vulnerableDependencies={project.vulnerableDependencies}
              />
            </>
          )}
          {activeTab === ProjectTab.Runtimes && (
            <RuntimesTab runtimes={project.runtimes} />
          )}
          {activeTab === ProjectTab.Deployments && (
            <DeploymentsTab projectId={project.id} />
          )}
        </Box>
      </FindingActionsProvider>
    </PageContainer>
  );
};
