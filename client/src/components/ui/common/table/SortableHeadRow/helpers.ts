import { ACTIONS_COLUMN_KEY } from "@/components/ui/common/table/constants";
import type { ActionsColumnKey } from "@/components/ui/common/table/types";

export const isSortKey = <SortKey extends string>(
  key: SortKey | ActionsColumnKey,
): key is SortKey => key !== ACTIONS_COLUMN_KEY;
