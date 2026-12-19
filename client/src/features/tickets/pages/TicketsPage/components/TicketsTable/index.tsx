import React from "react";
import Box from "@mui/material/Box";
import ConfirmationNumberOutlined from "@mui/icons-material/ConfirmationNumberOutlined";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import { ListEmptyState } from "@/components/ui/common/feedback/ListEmptyState";
import { useT } from "@/contexts/I18nContext";
import type { Ticket } from "@/domains/tickets/types";
import { TicketSortField } from "@/enums";
import {
  ACTIONS_COLUMN_KEY,
  type SortableHeadColumn,
  SortableHeadRow,
} from "@/components/ui/common/table/SortableHeadRow";
import { LoadingStatus } from "@/components/ui/common/feedback/LoadingStatus";
import { LoadingTableBody } from "@/components/ui/common/table/LoadingTableBody";
import type { SkeletonCell } from "@/components/ui/common/table/TableSkeletonRows";
import { useHorizontalScrollSync } from "@/hooks/useHorizontalScrollSync";
import type { SortState } from "@/hooks/useSortState";
import {
  OVERFLOWING_ATTRIBUTE,
  STICKY_ACTIONS_COLUMN_SX,
} from "@/components/ui/common/table/stickyActionsColumn";
import { TicketRow } from "@/features/tickets/pages/TicketsPage/components/TicketsTable/components/TicketRow";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";

interface Props {
  tickets: Ticket[];
  sort: SortState<TicketSortField>;
  onToggleSort: (col: TicketSortField) => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string, reference: string) => void;
  hasFiltersApplied: boolean;
  loading?: boolean;
}

const TICKETS_COLUMN_WIDTHS = [
  "auto",
  "110px",
  "130px",
  "170px",
  "100px",
  "120px",
] as const;

const TICKETS_TABLE_SX = {
  minWidth: "820px",
  tableLayout: "fixed",
  ...STICKY_ACTIONS_COLUMN_SX,
} as const;

const COL_GROUP = (
  <Box component="colgroup">
    {TICKETS_COLUMN_WIDTHS.map((w) => (
      <Box key={w} component="col" sx={{ width: w }} />
    ))}
  </Box>
);

const SKELETON_CELLS: readonly SkeletonCell[] = [
  "title",
  "chip",
  "chip",
  "avatar",
  "count",
  "empty",
];

const TicketsTableComponent: React.FC<Props> = ({
  tickets,
  sort,
  onToggleSort,
  onEdit,
  onDelete,
  hasFiltersApplied,
  loading = false,
}) => {
  const t = useT();
  const { headerRef, bodyRef, overflowing, syncHeader } =
    useHorizontalScrollSync();

  const columns: SortableHeadColumn<
    TicketSortField | typeof ACTIONS_COLUMN_KEY
  >[] = [
    {
      key: TicketSortField.Title,
      label: t("tickets.list.col_ticket"),
      sortable: true,
    },
    {
      key: TicketSortField.Priority,
      label: t("tickets.list.col_priority"),
      sortable: true,
    },
    {
      key: TicketSortField.Status,
      label: t("tickets.list.col_status"),
      sortable: true,
    },
    {
      key: TicketSortField.Assignee,
      label: t("tickets.list.col_assignee"),
      sortable: true,
    },
    {
      key: TicketSortField.Comments,
      label: t("tickets.list.col_comments"),
      align: "center",
      sortable: true,
    },
    { key: ACTIONS_COLUMN_KEY, label: "" },
  ];

  if (!loading && tickets.length === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ListEmptyState
          filtered={hasFiltersApplied}
          emptyIcon={ConfirmationNumberOutlined}
          emptyTitle={t("tickets.list.empty_title")}
          emptySubtitle={t("tickets.list.empty_subtitle_create")}
          filteredSubtitle={t("tickets.list.empty_subtitle_search")}
        />
      </Box>
    );
  }

  return (
    <Box
      {...{ [OVERFLOWING_ATTRIBUTE]: overflowing }}
      sx={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <Box
        ref={headerRef}
        sx={{
          flexShrink: 0,
          overflow: "hidden",
          scrollbarGutter: "stable",
          background: "var(--s2)",
          boxShadow: "inset 0 -1px 0 var(--border)",
        }}
      >
        <Table sx={TICKETS_TABLE_SX}>
          {COL_GROUP}
          <TableHead sx={COLUMN_HEAD_SX}>
            <SortableHeadRow
              columns={columns}
              sort={sort}
              onSort={onToggleSort}
            />
          </TableHead>
        </Table>
      </Box>

      <Box
        ref={bodyRef}
        onScroll={syncHeader}
        sx={{
          position: "relative",
          flex: 1,
          overflowX: loading ? "hidden" : "auto",
          overflowY: loading ? "hidden" : "auto",
          scrollbarGutter: "stable",
        }}
      >
        <Table sx={TICKETS_TABLE_SX}>
          {COL_GROUP}
          <LoadingTableBody loading={loading} skeletonCells={SKELETON_CELLS}>
            {tickets.map((ticket) => (
              <TicketRow
                key={ticket.id}
                ticket={ticket}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </LoadingTableBody>
        </Table>
        {loading && <LoadingStatus label={t("tickets.list.loading")} />}
      </Box>
    </Box>
  );
};

export const TicketsTable = React.memo(TicketsTableComponent);
