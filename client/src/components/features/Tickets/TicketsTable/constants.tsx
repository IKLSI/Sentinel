import Box from "@mui/material/Box";
import { STICKY_ACTIONS_COLUMN_SX } from "@/components/ui/common/table/stickyActionsColumn";
import type { SkeletonCell } from "@/components/ui/common/table/types";

const TICKETS_COLUMN_WIDTHS = [
  "auto",
  "110px",
  "130px",
  "170px",
  "100px",
  "120px",
] as const;

export const COL_GROUP = (
  <Box component="colgroup">
    {TICKETS_COLUMN_WIDTHS.map((w) => (
      <Box key={w} component="col" sx={{ width: w }} />
    ))}
  </Box>
);

export const SKELETON_CELLS: readonly SkeletonCell[] = [
  "title",
  "chip",
  "chip",
  "avatar",
  "count",
  "empty",
];

export const TICKETS_TABLE_SX = {
  minWidth: "820px",
  tableLayout: "fixed",
  ...STICKY_ACTIONS_COLUMN_SX,
} as const;
