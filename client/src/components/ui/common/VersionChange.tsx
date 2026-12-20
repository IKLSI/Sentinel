import Box from "@mui/material/Box";

import type React from "react";
import type { VersionChangeProps } from "@/components/ui/common/types";

export const VersionChange: React.FC<VersionChangeProps> = ({
  current,
  target,
  targetColor,
  targetBold = false,
  currentColor = "var(--muted)",
  arrowColor = "var(--muted)",
  sx,
}) => (
  <Box
    component="span"
    sx={[
      { display: "inline-flex", alignItems: "center", gap: "6px" },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Box component="span" sx={{ color: currentColor }}>
      {current}
    </Box>
    {target != null && (
      <>
        <Box component="span" sx={{ color: arrowColor }}>
          →
        </Box>
        <Box
          component="span"
          sx={{ color: targetColor, fontWeight: targetBold ? 600 : undefined }}
        >
          {target}
        </Box>
      </>
    )}
  </Box>
);
