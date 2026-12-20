import TableBody from "@mui/material/TableBody";
import type React from "react";
import { TableSkeletonRows } from "@/components/ui/common/table/TableSkeletonRows";
import type { LoadingTableBodyProps } from "@/components/ui/common/table/types";
import { DELAYED_REVEAL_SX } from "@/styles/keyframes";

export const LoadingTableBody: React.FC<LoadingTableBodyProps> = ({
  loading,
  skeletonCells,
  skeletonRows,
  children,
}) => (
  <TableBody
    aria-busy={loading || undefined}
    sx={loading ? DELAYED_REVEAL_SX : undefined}
  >
    {loading ? (
      <TableSkeletonRows cells={skeletonCells} rows={skeletonRows} />
    ) : (
      children
    )}
  </TableBody>
);
