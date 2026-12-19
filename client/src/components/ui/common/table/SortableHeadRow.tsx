import TableRow from "@mui/material/TableRow";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import type { CellAlign } from "@/components/ui/common/table/VirtualTable/TableCells";
import { SortDirection } from "@/enums";
import type { SortState } from "@/hooks/useSortState";

export const ACTIONS_COLUMN_KEY = "actions";

type ActionsColumnKey = typeof ACTIONS_COLUMN_KEY;

export interface SortableHeadColumn<Key extends string> {
  key: Key;
  label: string;
  width?: string;
  align?: CellAlign;
  sortable?: boolean;
}

interface SortableHeadRowProps<SortKey extends string> {
  columns: readonly SortableHeadColumn<SortKey | ActionsColumnKey>[];
  sort: SortState<SortKey> | undefined;
  onSort: (key: SortKey) => void;
}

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
