import type React from "react";

export interface VirtualTableColumn {
  key: string;
  label: string;
  width: string;
  align?: CellAlign;
  sortable?: boolean;
}

export interface VirtualTableSort {
  key: string;
  direction: SortDirection;
}

export interface VirtualTableProps<T> {
  rows: T[];
  getRowId: (row: T, index: number) => string | number;
  columns: VirtualTableColumn[];
  estimateRowHeight: number;
  renderRow: (row: T, index: number) => React.ReactNode;
  overscan?: number;
  sort?: VirtualTableSort;
  onSortChange?: (key: string) => void;
  noResultsLabel?: string;
  footer?: React.ReactNode;
  minWidth?: string;
}

export type CellAlign = "left" | "center" | "right";

export type SortDirection = "asc" | "desc";

export interface Props {
  height: number;
  columnCount: number;
}
