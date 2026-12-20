import type { ApiKey } from "@/domains/apiKeys/types";
import type { ApiKeySortField } from "@/enums";
import type { SortState } from "@/hooks/useSortState";

export interface Props {
  keys: ApiKey[];
  sort: SortState<ApiKeySortField>;
  onSort: (col: ApiKeySortField) => void;
  onRevoke: (apiKey: ApiKey) => void;
  loading?: boolean;
}
