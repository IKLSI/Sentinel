import GppBadOutlined from "@mui/icons-material/GppBadOutlined";
import InventoryOutlined from "@mui/icons-material/InventoryOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";
import Box from "@mui/material/Box";
import { useNavigate, useParams } from "@tanstack/react-router";
import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { DEMO_PATHS } from "@/components/features/Landing/Demo/constants";
import { TAB_INDEX } from "@/components/features/Landing/Demo/DemoProject/constants";
import { findDemoProject } from "@/components/features/Landing/Demo/fixtures/projects";
import { DependenciesTab } from "@/components/features/Projects/DependenciesTab";
import { toVulnerabilityRows } from "@/components/features/Projects/filters";
import { FindingActionsContext } from "@/components/features/Projects/findingActions";
import { ProjectHeaderCard } from "@/components/features/Projects/ProjectHeaderCard";
import { RuntimesTab } from "@/components/features/Projects/RuntimesTab";
import { VulnerabilitiesTab } from "@/components/features/Projects/VulnerabilitiesTab";
import { PageContainer } from "@/components/layout/PageContainer";
import { TabBar } from "@/components/ui/common/TabBar";
import type { TabBarItem } from "@/components/ui/common/types";

export const DemoProject: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams({ strict: false });
  const project = findDemoProject(id);
  const [activeTab, setActiveTab] = useState<number>(TAB_INDEX.vulnerabilities);

  const vulnerabilities = useMemo(
    () => toVulnerabilityRows(project.dependencies),
    [project],
  );
  const findingActions = useMemo(
    () => ({
      projectId: project.id,
      createTicket: () => navigate({ to: DEMO_PATHS.tickets }),
      creatingFindingKey: null,
      removeSuppression: () => {},
      removingSuppressionId: null,
    }),
    [project.id, navigate],
  );
  const eolRuntimes = project.runtimes.filter((r) => r.isEol).length;

  const tabDefs: TabBarItem[] = [
    {
      icon: <GppBadOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.vulnerabilities"),
    },
    {
      icon: <InventoryOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.dependencies"),
    },
    {
      icon: <StorageOutlined sx={{ fontSize: 16 }} />,
      label: t("tech_health.tab.runtimes"),
    },
  ];

  return (
    <PageContainer sx={{ height: "100%", boxSizing: "border-box" }}>
      <ProjectHeaderCard project={project} eolRuntimes={eolRuntimes} />

      <TabBar tabs={tabDefs} active={activeTab} onChange={setActiveTab} />

      <FindingActionsContext.Provider value={findingActions}>
        <Box
          sx={{
            flex: "1 1 auto",
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            pt: "20px",
          }}
        >
          {activeTab === TAB_INDEX.vulnerabilities && (
            <VulnerabilitiesTab vulns={vulnerabilities} />
          )}
          {activeTab === TAB_INDEX.dependencies && (
            <DependenciesTab dependencies={project.dependencies} />
          )}
          {activeTab === TAB_INDEX.runtimes && (
            <RuntimesTab runtimes={project.runtimes} />
          )}
        </Box>
      </FindingActionsContext.Provider>
    </PageContainer>
  );
};
