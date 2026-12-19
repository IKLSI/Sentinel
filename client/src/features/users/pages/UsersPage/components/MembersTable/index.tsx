import type React from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";
import { LoadingStatus } from "@/components/ui/common/feedback/LoadingStatus";
import { LoadingTableBody } from "@/components/ui/common/table/LoadingTableBody";
import {
  type SortableHeadColumn,
  SortableHeadRow,
} from "@/components/ui/common/table/SortableHeadRow";
import type { SkeletonCell } from "@/components/ui/common/table/TableSkeletonRows";
import { useT } from "@/contexts/I18nContext";
import type { User } from "@/domains/users/types";
import { SortDirection, UserSortField } from "@/enums";
import { MemberRow } from "@/features/users/pages/UsersPage/components/MembersTable/components/MemberRow";
import type { useMemberAccessChanges } from "@/features/users/pages/UsersPage/hooks";
import type { SortState } from "@/hooks/useSortState";

const SKELETON_CELLS: readonly SkeletonCell[] = [
  "avatar",
  "chip",
  "chip",
  "text",
  "empty",
];

const ACTIONS_COLUMN_KEY = "actions";

type MemberColumnKey = UserSortField | typeof ACTIONS_COLUMN_KEY;

const isSortableColumn = (key: MemberColumnKey): key is UserSortField =>
  key !== ACTIONS_COLUMN_KEY;

interface Props {
  members: User[];
  loading: boolean;
  sort: SortState<UserSortField>;
  onSort: (field: UserSortField) => void;
  currentUserId: string | undefined;
  accessChanges: ReturnType<typeof useMemberAccessChanges>;
}

export const MembersTable: React.FC<Props> = ({
  members,
  loading,
  sort,
  onSort,
  currentUserId,
  accessChanges,
}) => {
  const t = useT();

  const columns: SortableHeadColumn<MemberColumnKey>[] = [
    {
      key: UserSortField.Member,
      label: t("settings.members.col_member"),
      width: "50%",
      sortable: true,
    },
    {
      key: UserSortField.Role,
      label: t("settings.members.col_role"),
      width: "13%",
      sortable: true,
    },
    {
      key: UserSortField.Status,
      label: t("settings.members.col_status"),
      width: "14%",
      sortable: true,
    },
    {
      key: UserSortField.LastLogin,
      label: t("settings.members.col_last_login"),
      width: "15%",
      sortable: true,
    },
    { key: ACTIONS_COLUMN_KEY, label: "", width: "8%" },
  ];

  const handleSort = (key: MemberColumnKey) => {
    if (isSortableColumn(key)) onSort(key);
  };

  return (
    <Box sx={{ position: "relative", flex: 1, overflow: "hidden" }}>
      <Table sx={{ tableLayout: "fixed", fontSize: "12px" }}>
        <TableHead sx={COLUMN_HEAD_SX}>
          <SortableHeadRow
            columns={columns}
            sortKey={sort.col}
            ascending={sort.dir === SortDirection.Asc}
            onSort={handleSort}
          />
        </TableHead>
        <LoadingTableBody loading={loading} skeletonCells={SKELETON_CELLS}>
          {members.map((m) => (
            <MemberRow
              key={m.id}
              member={m}
              isCurrentUser={m.id === currentUserId}
              busy={accessChanges.isMemberBusy(m)}
              onToggleAccessStatus={accessChanges.handleToggleAccessStatus}
              onRoleChange={accessChanges.handleRoleChange}
            />
          ))}
        </LoadingTableBody>
      </Table>
      {loading && <LoadingStatus label={t("settings.members.loading")} />}
    </Box>
  );
};
