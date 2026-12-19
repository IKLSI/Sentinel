import type React from "react";
import TableBody from "@mui/material/TableBody";
import {
  type SkeletonCell,
  TableSkeletonRows,
} from "@/components/ui/common/table/TableSkeletonRows";
import { DELAYED_REVEAL_SX } from "@/styles/keyframes";

interface LoadingTableBodyProps {
  loading: boolean;
  skeletonCells: readonly SkeletonCell[];
  skeletonRows?: number;
  children: React.ReactNode;
}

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
