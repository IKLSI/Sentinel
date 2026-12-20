import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type React from "react";
import { skeletonRowIds } from "@/components/ui/common/feedback/skeletonShapes";
import { CellShape } from "@/components/ui/common/table/TableSkeletonRows/_components/CellShape";
import type { TableSkeletonRowsProps } from "@/components/ui/common/table/types";

export const TableSkeletonRows: React.FC<TableSkeletonRowsProps> = ({
  cells,
  rows = 6,
  size = "medium",
}) => {
  const columns = cells.map((cell, offset) => ({
    cell,
    offset,
    id: `column-${offset}`,
  }));

  return skeletonRowIds(rows).map(({ id, position }) => (
    <TableRow key={id}>
      {columns.map((column) => (
        <TableCell key={column.id} size={size} sx={{ height: 36 }}>
          <CellShape cell={column.cell} position={position + column.offset} />
        </TableCell>
      ))}
    </TableRow>
  ));
};
