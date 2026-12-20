import type React from "react";
import type { VirtualTableColumn } from "@/components/ui/common/table/VirtualTable/types";
import type { FilterFieldDefinition } from "@/components/ui/forms/FilterBuilder/types";
import type { useGridControls } from "@/hooks/useGridControls";

export interface Props<T> {
  controls: ReturnType<typeof useGridControls<T>>;
  fields: FilterFieldDefinition[];
  columns: VirtualTableColumn[];
  getRowId: (row: T) => string;
  renderRow: (row: T, index: number) => React.ReactNode;
  countKey: string;
  estimateRowHeight?: number;
}
