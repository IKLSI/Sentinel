import type { useMemberAccessChanges } from "@/components/routes/Admin/Users/hooks";
import type { User } from "@/domains/users/types";
import type { UserSortField } from "@/enums";
import type { SortState } from "@/hooks/useSortState";

export interface Props {
  members: User[];
  loading: boolean;
  sort: SortState<UserSortField>;
  onSort: (field: UserSortField) => void;
  currentUserId: string | undefined;
  accessChanges: ReturnType<typeof useMemberAccessChanges>;
}
