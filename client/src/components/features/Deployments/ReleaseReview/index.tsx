import Box from "@mui/material/Box";
import type React from "react";
import { REVIEW_GRID_COLUMNS } from "@/components/features/Deployments/constants";
import { DependenciesPanel } from "@/components/features/Deployments/DependenciesPanel";
import { ReleaseChecksPanel } from "@/components/features/Deployments/ReleaseChecksPanel";
import { ReleaseNotesPanel } from "@/components/features/Deployments/ReleaseNotesPanel";
import type { ReleaseComparison } from "@/domains/deployments/types";

interface Props {
  comparison: ReleaseComparison;
}

export const ReleaseReview: React.FC<Props> = ({ comparison }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: REVIEW_GRID_COLUMNS,
      alignItems: "start",
      gap: "20px",
      pb: "24px",
    }}
  >
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        minWidth: 0,
      }}
    >
      <ReleaseChecksPanel comparison={comparison} />
      <DependenciesPanel comparison={comparison} />
    </Box>
    <Box sx={{ position: { lg: "sticky" }, top: 0, minWidth: 0 }}>
      <ReleaseNotesPanel comparison={comparison} />
    </Box>
  </Box>
);
