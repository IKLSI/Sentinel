import Box from "@mui/material/Box";
import { memo } from "react";
import {
  RISK_LEVELS,
  riskBarStyle,
  riskBarsSx,
} from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskBars/constants";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskBars/types";

export const RiskBars = memo<Props>(({ weight, color }) => (
  <Box component="span" aria-hidden sx={riskBarsSx}>
    {RISK_LEVELS.map((level) => (
      <span
        key={level}
        style={riskBarStyle(level, level <= weight ? color : null)}
      />
    ))}
  </Box>
));
RiskBars.displayName = "RiskBars";
