import TableRow from "@mui/material/TableRow";
import { isSortKey } from "@/components/ui/common/table/SortableHeadRow/helpers";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import type { SortableHeadRowProps } from "@/components/ui/common/table/types";
import { SortDirection } from "@/enums";

export const SortableHeadRow = <SortKey extends string>({
  columns,
  sort,
  onSort,
}: SortableHeadRowProps<SortKey>) => (
  <TableRow>
    {columns.map(({ key, label, width, align, sortable = false }) => (
      <SortableTh
        key={key}
        width={width}
        align={align}
        sortable={sortable}
        active={sort?.col === key}
        ascending={sort?.dir === SortDirection.Asc}
        onSort={sortable && isSortKey(key) ? () => onSort(key) : undefined}
      >
        {label}
      </SortableTh>
    ))}
  </TableRow>
);
