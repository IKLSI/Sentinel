import type React from "react";
import type { ACTIONS_COLUMN_KEY } from "@/components/ui/common/table/constants";
import type { CellAlign } from "@/components/ui/common/table/VirtualTable/types";
import type { SortState } from "@/hooks/useSortState";

export interface LoadingTableBodyProps {
  loading: boolean;
  skeletonCells: readonly SkeletonCell[];
  skeletonRows?: number;
  children: React.ReactNode;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  onChange: (p: number) => void;
  countLabel: string;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
}

export interface RowAction {
  icon: React.ReactNode;
  label: string;
  onClick: (e: React.MouseEvent) => void;
  color?: "accent" | "red" | "green" | "yellow" | "orange";
  disabled?: boolean;
}

export type ActionsColumnKey = typeof ACTIONS_COLUMN_KEY;

export interface SortableHeadColumn<Key extends string> {
  key: Key;
  label: string;
  width?: string;
  align?: CellAlign;
  sortable?: boolean;
}

export interface SortableHeadRowProps<SortKey extends string> {
  columns: readonly SortableHeadColumn<SortKey | ActionsColumnKey>[];
  sort: SortState<SortKey> | undefined;
  onSort: (key: SortKey) => void;
}

export interface SortableThProps {
  children?: React.ReactNode;
  align?: CellAlign;
  sortable?: boolean;
  active?: boolean;
  ascending?: boolean;
  onSort?: () => void;
  width?: string;
}

export type SkeletonCell =
  "title" | "avatar" | "chip" | "text" | "count" | "empty";

export interface TableSkeletonRowsProps {
  cells: readonly SkeletonCell[];
  rows?: number;
  size?: "small" | "medium";
}

export interface TDProps {
  children: React.ReactNode;
  mono?: boolean;
  muted?: boolean;
  align?: CellAlign;
}

export interface TRProps {
  children: React.ReactNode;
  selected?: boolean;
  onClick?: (event: React.MouseEvent<HTMLTableRowElement>) => void;
}
