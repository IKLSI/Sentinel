import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { REVIEW_GRID_COLUMNS } from "@/components/features/Deployments/constants";
import { ListSkeleton } from "@/components/ui/common/feedback/ListSkeleton";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";

export const DeploymentSkeleton: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingRegion label={t("deployments.loading")}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: REVIEW_GRID_COLUMNS,
          gap: "20px",
        }}
      >
        <ListSkeleton rows={7} rowHeight={42} />
        <ListSkeleton rows={5} rowHeight={42} />
      </Box>
    </LoadingRegion>
  );
};
