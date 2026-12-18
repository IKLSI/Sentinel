import React from "react";
import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import EditOutlined from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { RowActions } from "@/components/ui/common/table/RowActions";
import { ROW_ACTIONS_CELL_SX } from "@/components/ui/common/table/stickyActionsColumn";
import { useT } from "@/contexts/I18nContext";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import type { Ticket } from "@/domains/tickets/types";
import { STATUS_TONES, statusLabel } from "@/features/tickets/constants";
import { TonePill } from "@/components/ui/common/TonePill";
import { PRIORITY_TONES } from "@/constants/severities";
import type { TicketStatus } from "@/enums";
import {
  priorityLabelKeyOf,
  typeIconOf,
  typeTileSx,
  typeTooltipKeyOf,
} from "@/features/tickets/pages/TicketsPage/helpers";

const ASSIGNEE_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  minWidth: 0,
} as const;

const ROW_SX = {
  cursor: "pointer",
  "& > td": { py: "8px" },
} as const;

const TITLE_CELL_SX = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minWidth: 0,
} as const;

const TITLE_LINK_SX = {
  display: "block",
  minWidth: 0,
  textDecoration: "none",
  color: "var(--text)",
  "&:hover": { color: "var(--accent)", textDecoration: "none" },
} as const;

const META_SX = {
  display: "flex",
  alignItems: "center",
  gap: "6px",
  mt: "2px",
  fontSize: "11.5px",
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;

const REFERENCE_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "11px",
  color: "var(--muted2)",
} as const;

const commentCountSx = (hasComments: boolean) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    fontSize: "12.5px",
    fontWeight: 600,
    fontVariantNumeric: "tabular-nums",
    color: hasComments ? "var(--text-secondary)" : "var(--muted)",
    opacity: hasComments ? 1 : 0.7,
  }) as const;

interface Props {
  ticket: Ticket;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string, reference: string) => void;
}

const TicketRowComponent: React.FC<Props> = ({ ticket, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const router = useRouter();
  const t = useT();
  const isAdmin = useIsAdmin();

  const editAction = {
    icon: <EditOutlined sx={{ fontSize: 15 }} />,
    label: t("common.edit"),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onEdit(ticket);
    },
    color: "accent" as const,
  };
  const deleteAction = {
    icon: <DeleteOutlineOutlined sx={{ fontSize: 15 }} />,
    label: t("common.delete"),
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      onDelete(ticket.id, ticket.reference);
    },
    color: "red" as const,
  };

  return (
    <TableRow
      hover
      onClick={() =>
        navigate({ to: "/tickets/$id", params: { id: ticket.id } })
      }
      onMouseEnter={() =>
        void router.preloadRoute({
          to: "/tickets/$id",
          params: { id: ticket.id },
        })
      }
      sx={ROW_SX}
    >
      <TableCell>
        <Box sx={TITLE_CELL_SX}>
          <AppTooltip title={t(typeTooltipKeyOf(ticket.type))}>
            <Box sx={typeTileSx(ticket.type, 32)}>
              {typeIconOf(ticket.type)}
            </Box>
          </AppTooltip>
          <Box sx={{ minWidth: 0 }}>
            <Box
              component={Link}
              to={`/tickets/${ticket.id}`}
              onClick={(e: React.MouseEvent) => e.stopPropagation()}
              sx={TITLE_LINK_SX}
            >
              <TruncatedText text={ticket.title} fontSize="13px" strong />
            </Box>
            <Box sx={META_SX}>
              <Box component="span" sx={REFERENCE_SX}>
                {ticket.reference}
              </Box>
              {ticket.projectName && (
                <>
                  <Box component="span" sx={{ color: "var(--border2)" }}>
                    ·
                  </Box>
                  <Box component="span" sx={{ minWidth: 0 }}>
                    {ticket.projectName}
                  </Box>
                </>
              )}
            </Box>
          </Box>
        </Box>
      </TableCell>

      <TableCell>
        <TonePill tone={PRIORITY_TONES[ticket.priority]} dot>
          {t(priorityLabelKeyOf(ticket.priority))}
        </TonePill>
      </TableCell>

      <TableCell>
        <TonePill tone={STATUS_TONES[ticket.status as TicketStatus]}>
          {statusLabel(t, ticket.status)}
        </TonePill>
      </TableCell>

      <TableCell>
        {ticket.assignedToName ? (
          <Box sx={ASSIGNEE_SX}>
            <TruncatedText text={ticket.assignedToName} fontSize="13px" />
          </Box>
        ) : (
          <Box sx={ASSIGNEE_SX}>
            <Box sx={{ fontSize: "12.5px", color: "var(--muted)" }}>
              {t("tickets.list.unassigned")}
            </Box>
          </Box>
        )}
      </TableCell>

      <TableCell align="center">
        <Box sx={commentCountSx(ticket.commentCount > 0)}>
          {ticket.commentCount}
        </Box>
      </TableCell>

      <TableCell
        align="right"
        onClick={(e: React.MouseEvent) => e.stopPropagation()}
        sx={ROW_ACTIONS_CELL_SX}
      >
        <RowActions
          actions={isAdmin ? [editAction, deleteAction] : [editAction]}
        />
      </TableCell>
    </TableRow>
  );
};

export const TicketRow = React.memo(TicketRowComponent);
