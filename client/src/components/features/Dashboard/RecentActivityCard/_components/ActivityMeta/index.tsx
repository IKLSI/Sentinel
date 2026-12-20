import Box from "@mui/material/Box";
import type React from "react";
import {
  DASHBOARD_CODE_CHIP_SX,
  DASHBOARD_ITEM_META_SX,
} from "@/components/features/Dashboard/constants";
import {
  CVSS_DECIMALS,
  scoreChipSx,
} from "@/components/features/Dashboard/RecentActivityCard/_components/ActivityMeta/constants";
import type { Props } from "@/components/features/Dashboard/RecentActivityCard/_components/ActivityMeta/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";

export const ActivityMeta: React.FC<Props> = ({ item, tone }) => {
  if (item.type === "vuln")
    return (
      <Box sx={DASHBOARD_ITEM_META_SX}>
        {item.vulnCveId && (
          <Box component="span" sx={DASHBOARD_CODE_CHIP_SX}>
            {item.vulnCveId}
          </Box>
        )}
        {item.vulnCvssScore !== null && item.vulnCvssScore !== undefined && (
          <Box component="span" sx={scoreChipSx(tone)}>
            CVSS {item.vulnCvssScore.toFixed(CVSS_DECIMALS)}
          </Box>
        )}
        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
          {item.projectName}
          {item.vulnOtherCount ? ` +${item.vulnOtherCount}` : ""}
        </Box>
      </Box>
    );

  const showsReference = !!item.reference && (item.count ?? 0) <= 1;
  if (!showsReference && !item.detail) return null;

  return (
    <Box sx={DASHBOARD_ITEM_META_SX}>
      {showsReference && (
        <Box component="span" sx={DASHBOARD_CODE_CHIP_SX}>
          {item.reference}
        </Box>
      )}
      {item.detail && (
        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
          {item.detail}
        </Box>
      )}
    </Box>
  );
};
