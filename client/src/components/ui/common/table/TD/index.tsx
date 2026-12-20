import TableCell from "@mui/material/TableCell";
import type React from "react";
import type { TDProps } from "@/components/ui/common/table/types";

export const TD: React.FC<TDProps> = ({
  children,
  mono,
  muted,
  align = "left",
}) => (
  <TableCell
    align={align}
    sx={{
      fontSize: "12px",
      fontFamily: mono ? "var(--font-mono)" : "inherit",
      color: muted ? "var(--muted2)" : "var(--text)",
    }}
  >
    {children}
  </TableCell>
);
