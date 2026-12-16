import type React from "react";
import Box from "@mui/material/Box";
import { ListSkeleton } from "@/components/ui/common/feedback/ListSkeleton";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { useT } from "@/contexts/I18nContext";
import { REVIEW_GRID_COLUMNS } from "@/features/deployments/constants";

export const DeploymentSkeleton: React.FC = () => {
  const t = useT();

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
