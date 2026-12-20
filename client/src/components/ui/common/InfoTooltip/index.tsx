import Box from "@mui/material/Box";
import Tooltip from "@mui/material/Tooltip";
import type React from "react";
import {
  ARROW_SX,
  LIST_SX,
  TOOLTIP_SX,
} from "@/components/ui/common/InfoTooltip/constants";
import type { InfoTooltipProps } from "@/components/ui/common/types";

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  title,
  items,
  placement = "bottom",
  children,
}) => (
  <Tooltip
    placement={placement}
    arrow
    slotProps={{ tooltip: { sx: TOOLTIP_SX }, arrow: { sx: ARROW_SX } }}
    title={
      items ? (
        <>
          <Box sx={{ fontWeight: 700 }}>{title}</Box>
          <Box component="ul" sx={LIST_SX}>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </Box>
        </>
      ) : (
        title
      )
    }
  >
    {children}
  </Tooltip>
);
