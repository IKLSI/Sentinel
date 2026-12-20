import AddTaskOutlined from "@mui/icons-material/AddTaskOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import { useNavigate } from "@tanstack/react-router";
import { memo } from "react";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { NO_VALUE } from "@/constants/display";
import { statusLabel } from "@/constants/tickets";
import { useT } from "@/contexts/I18nContext";
import type { FindingTicket } from "@/domains/projects/types";
import { type FindingKind, TicketStatus } from "@/enums";
import { useFindingActions } from "@/features/projects/pages/ProjectDetailPage/findingActions";

const createButtonSx = {
  p: 0,
  cursor: "pointer",
  width: 26,
  height: 26,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "var(--r-sm)",
  color: "var(--muted)",
  transition: "color 0.12s",
  "&:hover": { color: "var(--accent)" },
  "&:disabled": { cursor: "default", opacity: 0.5 },
} as const;

const referenceSx = {
  font: "inherit",
  textAlign: "inherit",
  cursor: "pointer",
  display: "inline-flex",
  fontFamily: "var(--font-mono)",
} as const;

const variantOf = (status: string) => {
  if (status === TicketStatus.Resolved) return "green";
  if (status === TicketStatus.Closed) return "gray";
  return "blue";
};

interface Props {
  kind: FindingKind;
  findingKey: string;
  linkedTicket?: FindingTicket | null;
  actionable: boolean;
}

export const FindingTicketCell = memo<Props>(
  ({ kind, findingKey, linkedTicket, actionable }) => {
    const t = useT();
    const navigate = useNavigate();
    const { createTicket, creatingFindingKey } = useFindingActions();
    const creating = creatingFindingKey === findingKey;

    const openTicket = (ticketId: string) =>
      navigate({ to: "/tickets/$id", params: { id: ticketId } });

    if (linkedTicket) {
      return (
        <AppTooltip title={statusLabel(t, linkedTicket.status)}>
          <ButtonBase
            type="button"
            onClick={() => openTicket(linkedTicket.id)}
            sx={referenceSx}
          >
            <StatusChip variant={variantOf(linkedTicket.status)}>
              {linkedTicket.reference}
            </StatusChip>
          </ButtonBase>
        </AppTooltip>
      );
    }

    if (!actionable) {
      return (
        <Box component="span" sx={{ color: "var(--muted)" }}>
          {NO_VALUE}
        </Box>
      );
    }

    return (
      <AppTooltip title={t("tech_health.ticket.create")}>
        <IconButton
          type="button"
          aria-label={t("tech_health.ticket.create")}
          disabled={creatingFindingKey !== null}
          onClick={() => createTicket(kind, findingKey)}
          sx={createButtonSx}
        >
          {creating ? (
            <CircularProgress size={14} />
          ) : (
            <AddTaskOutlined sx={{ fontSize: 16 }} />
          )}
        </IconButton>
      </AppTooltip>
    );
  },
);
FindingTicketCell.displayName = "FindingTicketCell";
