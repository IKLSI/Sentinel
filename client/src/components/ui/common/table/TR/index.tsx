import TableRow from "@mui/material/TableRow";
import type React from "react";
import { rowSx } from "@/components/ui/common/table/TR/constants";
import type { TRProps } from "@/components/ui/common/table/types";

export const TR: React.FC<TRProps> = ({
  children,
  selected = false,
  onClick,
}) => (
  <TableRow hover onClick={onClick} sx={rowSx(selected, Boolean(onClick))}>
    {children}
  </TableRow>
);
