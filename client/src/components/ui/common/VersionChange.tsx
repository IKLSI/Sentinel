import Box from "@mui/material/Box";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";

interface Props {
  current: React.ReactNode;
  target?: React.ReactNode;
  targetColor: string;
  targetBold?: boolean;
  currentColor?: string;
  arrowColor?: string;
  sx?: SxProps<Theme>;
}

export const VersionChange: React.FC<Props> = ({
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
