import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import type React from "react";
import { useTranslation } from "react-i18next";
import { MemberRow } from "@/components/routes/Admin/Users/_components/MemberRow";
import { SKELETON_CELLS } from "@/components/routes/Admin/Users/_components/MembersTable/constants";
import type { Props } from "@/components/routes/Admin/Users/_components/MembersTable/types";

import { LoadingStatus } from "@/components/ui/common/feedback/LoadingStatus";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";
import { ACTIONS_COLUMN_KEY } from "@/components/ui/common/table/constants";
import { LoadingTableBody } from "@/components/ui/common/table/LoadingTableBody";
import { SortableHeadRow } from "@/components/ui/common/table/SortableHeadRow";
import type { SortableHeadColumn } from "@/components/ui/common/table/types";
import { UserSortField } from "@/enums";

export const MembersTable: React.FC<Props> = ({
  members,
  loading,
  sort,
  onSort,
  currentUserId,
  accessChanges,
}) => {
  const { t } = useTranslation();

  const columns: SortableHeadColumn<
    UserSortField | typeof ACTIONS_COLUMN_KEY
  >[] = [
    {
      key: UserSortField.Member,
      label: t("settings.members.col_member"),
      width: "26%",
      sortable: true,
    },
    {
      key: UserSortField.Email,
      label: t("settings.members.col_email"),
      width: "26%",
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

  return (
    <Box sx={{ position: "relative", flex: 1, overflow: "hidden" }}>
      <Table sx={{ tableLayout: "fixed" }}>
        <TableHead sx={COLUMN_HEAD_SX}>
          <SortableHeadRow columns={columns} sort={sort} onSort={onSort} />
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
