import KeyOutlined from "@mui/icons-material/KeyOutlined";
import TerminalOutlined from "@mui/icons-material/TerminalOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import { ApiKeysTab } from "@/components/routes/Admin/Settings/_components/ApiKeysTab";
import { JobsTab } from "@/components/routes/Admin/Settings/_components/JobsTab";
import { TabBar } from "@/components/ui/common/TabBar";
import type { TabBarItem } from "@/components/ui/common/types";
import { SettingsTab } from "@/enums";

export const SettingsPage: React.FC = () => {
  const { t } = useTranslation();

  const tabs: (TabBarItem & { id: SettingsTab })[] = [
    {
      id: SettingsTab.Jobs,
      label: t("settings.tab.jobs"),
      icon: <TerminalOutlined sx={{ fontSize: 16 }} />,
    },
    {
      id: SettingsTab.ApiKeys,
      label: t("settings.tab.api_keys"),
      icon: <KeyOutlined sx={{ fontSize: 16 }} />,
    },
  ];

  const [activeTab, setActiveTab] = useState<SettingsTab>(SettingsTab.Jobs);

  return (
    <PageContainer sx={{ p: 0 }}>
      <Box sx={{ px: "28px", pt: "20px", pb: 0, flexShrink: 0 }}>
        <TabBar
          tabs={tabs}
          active={tabs.findIndex((tab) => tab.id === activeTab)}
          onChange={(index) => setActiveTab(tabs[index].id)}
        />
      </Box>

      <Box
        sx={{
          flex: 1,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          p: "20px 28px",
        }}
      >
        {activeTab === SettingsTab.Jobs && <JobsTab />}
        {activeTab === SettingsTab.ApiKeys && <ApiKeysTab />}
      </Box>
    </PageContainer>
  );
};
