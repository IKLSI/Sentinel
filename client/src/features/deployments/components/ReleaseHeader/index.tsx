import type React from "react";
import Box from "@mui/material/Box";
import type {
  ReleaseComparison,
  ReleaseRefs,
} from "@/domains/deployments/types";
import { DeploymentToolbar } from "@/features/deployments/components/DeploymentToolbar";
import { ReleaseSummary } from "@/features/deployments/components/ReleaseSummary";

interface Props {
  refs: ReleaseRefs | undefined;
  base: string | undefined;
  head: string | undefined;
  comparison: ReleaseComparison | undefined;
  onCompare: (base: string, head: string) => void;
}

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
