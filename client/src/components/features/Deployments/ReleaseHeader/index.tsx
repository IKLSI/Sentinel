import Box from "@mui/material/Box";
import type React from "react";
import { DeploymentToolbar } from "@/components/features/Deployments/DeploymentToolbar";
import type { Props } from "@/components/features/Deployments/ReleaseHeader/types";
import { ReleaseSummary } from "@/components/features/Deployments/ReleaseSummary";

export const ReleaseHeader: React.FC<Props> = ({
  refs,
  base,
  head,
  comparison,
  onCompare,
}) => (
  <Box
    sx={{
      flexShrink: 0,
      mb: "20px",
      borderRadius: "var(--r-lg)",
      border: "1px solid var(--border)",
      boxShadow: "var(--sh-1)",
      background: "var(--s1)",
      overflow: "hidden",
    }}
  >
    <DeploymentToolbar
      refs={refs}
      base={base}
      head={head}
      onCompare={onCompare}
    />
    {comparison && <ReleaseSummary comparison={comparison} />}
  </Box>
);
