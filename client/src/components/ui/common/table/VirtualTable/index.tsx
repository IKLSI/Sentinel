import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";
import { SortableHeadRow } from "@/components/ui/common/table/SortableHeadRow";
import { OVERFLOWING_ATTRIBUTE } from "@/components/ui/common/table/stickyActionsColumn";
import { VirtualRowSpacer } from "@/components/ui/common/table/VirtualTable/_components/VirtualRowSpacer";
import {
  bodyRowsSx,
  DEFAULT_MIN_WIDTH,
  noResultsSx,
  tableSx,
} from "@/components/ui/common/table/VirtualTable/constants";
import type { VirtualTableProps } from "@/components/ui/common/table/VirtualTable/types";
import { SortDirection as HeadSortDirection } from "@/enums";
import { PANEL_SX } from "@/helpers/cardSx";
import { useHorizontalScrollSync } from "@/hooks/useHorizontalScrollSync";
import { useVirtualRows } from "@/hooks/useVirtualRows";

export function VirtualTable<T>({
  rows,
  getRowId,
  columns,
  estimateRowHeight,
  renderRow,
  overscan = 10,
  sort,
  onSortChange,
  noResultsLabel,
  footer,
  minWidth = DEFAULT_MIN_WIDTH,
}: VirtualTableProps<T>) {
  const { headerRef, bodyRef, body, overflowing, syncHeader } =
    useHorizontalScrollSync();
  const columnCount = columns.length;
  const showNoResults = rows.length === 0 && Boolean(noResultsLabel);
  const headSort = sort && {
    col: sort.key,
    dir:
      sort.direction === "asc" ? HeadSortDirection.Asc : HeadSortDirection.Desc,
  };

  const { virtualizer, items, paddingTop, paddingBottom } = useVirtualRows({
    count: rows.length,
    getScrollElement: () => body,
    estimateSize: estimateRowHeight,
    overscan,
  });

  const columnGroup = (
    <Box component="colgroup">
      {columns.map((column) => (
        <Box key={column.key} component="col" sx={{ width: column.width }} />
      ))}
    </Box>
  );

  return (
    <Box
      {...{ [OVERFLOWING_ATTRIBUTE]: overflowing }}
      sx={{
        flex: 1,
        minHeight: 0,
        ...PANEL_SX,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        ref={headerRef}
        sx={{
          flexShrink: 0,
          overflow: "hidden",
          scrollbarGutter: "stable",
          background: "var(--s2)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <Table sx={{ ...tableSx, minWidth }}>
          {columnGroup}
          <TableHead sx={COLUMN_HEAD_SX}>
            <SortableHeadRow
              columns={columns.map(({ key, label, align, sortable }) => ({
                key,
                label,
                align,
                sortable,
              }))}
              sort={headSort}
              onSort={(key) => onSortChange?.(key)}
            />
          </TableHead>
        </Table>
      </Box>

      <Box
        ref={bodyRef}
        onScroll={syncHeader}
        sx={{
          overflowY: "auto",
          overflowX: "auto",
          flex: 1,
          scrollbarGutter: "stable",
        }}
      >
        <Table
          sx={{
            ...tableSx,
            ...bodyRowsSx,
            minWidth,
            height: showNoResults ? "100%" : undefined,
          }}
        >
          {columnGroup}
          {showNoResults ? (
            <TableBody>
              <TableRow>
                <TableCell colSpan={columnCount} sx={noResultsSx}>
                  {noResultsLabel}
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            <>
              <TableBody>
                <VirtualRowSpacer
                  height={paddingTop}
                  columnCount={columnCount}
                />
              </TableBody>
              {items.map((item) => {
                const row = rows[item.index];
                return (
                  <TableBody
                    key={getRowId(row, item.index)}
                    data-index={item.index}
                    ref={virtualizer.measureElement}
                  >
                    {renderRow(row, item.index)}
                  </TableBody>
                );
              })}
              <TableBody>
                <VirtualRowSpacer
                  height={paddingBottom}
                  columnCount={columnCount}
                />
              </TableBody>
            </>
          )}
        </Table>
      </Box>

      {footer}
    </Box>
  );
}
