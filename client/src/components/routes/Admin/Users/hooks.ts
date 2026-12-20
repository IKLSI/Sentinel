import { useState } from "react";
import type { PendingMemberChange } from "@/components/routes/Admin/Users/_components/MemberAccessConfirmModal/types";
import { queryFromCriterion } from "@/components/routes/Admin/Users/filterParams";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { useUpdateUserMutation } from "@/domains/users/mutations";
import { useUsersQuery } from "@/domains/users/queries";
import type { User } from "@/domains/users/types";
import {
  SortDirection,
  UserAccessStatus,
  type UserRole,
  UserSortField,
} from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useServerListing } from "@/hooks/useServerListing";
import type { SortState } from "@/hooks/useSortState";

const MEMBERS_DEFAULT_SORT: SortState<UserSortField> = {
  col: UserSortField.Member,
  dir: SortDirection.Asc,
};

export const useMembersListing = (
  criterion: FilterCriterion | null,
  onCriterionChange: (criterion: FilterCriterion | null) => void,
) => {
  const { search, listParams, ...listing } = useServerListing({
    criterion,
    onCriterionChange,
    defaultSort: MEMBERS_DEFAULT_SORT,
    criteriaOf: queryFromCriterion,
  });
  const usersQuery = useUsersQuery(listParams);

  return { ...listing, memberSearch: search, usersQuery };
};

export const useMemberAccessChanges = () => {
  const onToggleError = useApiErrorSnackbar("settings.toast.toggle_error");
  const updateAccessStatus = useUpdateUserMutation();
  const [pendingChange, setPendingChange] =
    useState<PendingMemberChange | null>(null);

  const handleToggleAccessStatus = (member: User) => {
    if (member.accessStatus === UserAccessStatus.Active) {
      setPendingChange({ kind: "suspend", member });
      return;
    }
    updateAccessStatus.mutate(
      { id: member.id, data: { accessStatus: UserAccessStatus.Active } },
      { onError: onToggleError },
    );
  };

  const handleRoleChange = (member: User, role: UserRole) => {
    if (role !== member.role) setPendingChange({ kind: "role", member, role });
  };

  const confirmPendingChange = () => {
    if (!pendingChange) return;
    updateAccessStatus.mutate(
      {
        id: pendingChange.member.id,
        data:
          pendingChange.kind === "role"
            ? { role: pendingChange.role }
            : { accessStatus: UserAccessStatus.Suspended },
      },
      {
        onSuccess: () => setPendingChange(null),
        onError: onToggleError,
      },
    );
  };

  const isMemberBusy = (member: User) =>
    updateAccessStatus.isPending &&
    updateAccessStatus.variables?.id === member.id;

  return {
    pendingChange,
    saving: updateAccessStatus.isPending,
    isMemberBusy,
    handleToggleAccessStatus,
    handleRoleChange,
    confirmPendingChange,
    cancelPendingChange: () => setPendingChange(null),
  };
};
