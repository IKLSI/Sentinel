import type { RowAction } from "@/components/ui/common/table/types";

export interface Props {
  actions: (RowAction | null | false | undefined)[];
}
