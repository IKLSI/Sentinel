import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import type React from "react";

export const renderMetricCell = (
  value: React.ReactNode,
  emphasized: boolean,
  accent: string | undefined,
) => (
  <TableCell size="small" align="center">
    <Box
      sx={{
        color: emphasized ? accent : "var(--muted)",
        fontWeight: emphasized ? 700 : 500,
        fontSize: "13.5px",
        lineHeight: 1.25,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {value}
    </Box>
  </TableCell>
);

export const stopAndRun = (action: () => void) => (event: React.MouseEvent) => {
  event.stopPropagation();
  action();
};
