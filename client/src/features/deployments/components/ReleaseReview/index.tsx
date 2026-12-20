import Box from "@mui/material/Box";
import type React from "react";
import type { ReleaseComparison } from "@/domains/deployments/types";
import { DependenciesPanel } from "@/features/deployments/components/DependenciesPanel";
import { ReleaseChecksPanel } from "@/features/deployments/components/ReleaseChecksPanel";
import { ReleaseNotesPanel } from "@/features/deployments/components/ReleaseNotesPanel";
import { REVIEW_GRID_COLUMNS } from "@/features/deployments/constants";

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
