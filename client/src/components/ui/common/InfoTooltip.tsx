import type React from "react";
import Box from "@mui/material/Box";
import Tooltip, { type TooltipProps } from "@mui/material/Tooltip";

const TOOLTIP_BACKGROUND = "rgba(97, 97, 97, 0.92)";

const TOOLTIP_SX = {
  maxWidth: 280,
  px: "10px",
  py: "6px",
  borderRadius: "4px",
  background: TOOLTIP_BACKGROUND,
  color: "#fff",
  fontSize: "12px",
  lineHeight: 1.45,
  boxShadow: "none",
} as const;

const ARROW_SX = {
  color: TOOLTIP_BACKGROUND,
  "&::before": { boxShadow: "none" },
} as const;

const LIST_SX = {
  m: 0,
  pl: "18px",
  display: "flex",
  flexDirection: "column",
} as const;

interface Props {
  title: React.ReactNode;
  items?: string[];
  placement?: TooltipProps["placement"];
  children: TooltipProps["children"];
}

export const InfoTooltip: React.FC<Props> = ({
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
