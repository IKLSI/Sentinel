import Box from "@mui/material/Box";
import type React from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { IntegrationsCard } from "@/components/routes/Admin/Organisation/_components/IntegrationsCard";
import { OrganizationIdentityCard } from "@/components/routes/Admin/Organisation/_components/OrganizationIdentityCard";

export const OrganisationPage: React.FC = () => {
  return (
    <PageContainer>
      <Box sx={{ overflow: "auto", flex: 1, pr: "4px" }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            pb: "8px",
          }}
        >
          <OrganizationIdentityCard />
          <IntegrationsCard />
        </Box>
      </Box>
    </PageContainer>
  );
};
