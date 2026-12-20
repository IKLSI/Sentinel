import TableRow from "@mui/material/TableRow";
import { ACTIONS_COLUMN_KEY } from "@/components/ui/common/table/constants";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import type {
  ActionsColumnKey,
  SortableHeadRowProps,
} from "@/components/ui/common/table/types";
import { SortDirection } from "@/enums";

const isSortKey = <SortKey extends string>(
  key: SortKey | ActionsColumnKey,
): key is SortKey => key !== ACTIONS_COLUMN_KEY;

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
