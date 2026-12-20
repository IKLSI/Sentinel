import Box from "@mui/material/Box";
import type React from "react";
import { ResponsiveContainer } from "recharts";
import type { Props } from "@/components/features/Dashboard/ChartFrame/types";
import { RESPONSIVE_CHART_MIN_HEIGHT } from "@/components/features/Dashboard/constants";

export const ChartFrame: React.FC<Props> = ({ children }) => (
  <Box
    sx={{
      flex: 1,
      minHeight: RESPONSIVE_CHART_MIN_HEIGHT,
      position: "relative",
    }}
  >
    <Box sx={{ position: "absolute", inset: 0 }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </Box>
  </Box>
);
