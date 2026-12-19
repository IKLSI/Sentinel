import TableRow from "@mui/material/TableRow";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import type { CellAlign } from "@/components/ui/common/table/VirtualTable/TableCells";

export interface SortableHeadColumn<Key extends string> {
  key: Key;
  label: string;
  width?: string;
  align?: CellAlign;
  sortable?: boolean;
}

interface SortableHeadRowProps<Key extends string> {
  columns: readonly SortableHeadColumn<Key>[];
  sortKey: string | undefined;
  ascending: boolean;
  onSort: (key: Key) => void;
}

export const SortableHeadRow = <Key extends string>({
  columns,
  sortKey,
  ascending,
  onSort,
}: SortableHeadRowProps<Key>) => (
  <TableRow>
    {columns.map(({ key, label, width, align, sortable = false }) => (
      <SortableTh
        key={key}
        width={width}
        align={align}
        sortable={sortable}
        active={sortKey === key}
        ascending={ascending}
        onSort={() => onSort(key)}
      >
        {label}
      </SortableTh>
    ))}
  </TableRow>
);
