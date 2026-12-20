import AddTaskOutlined from "@mui/icons-material/AddTaskOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import { useNavigate } from "@tanstack/react-router";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  createButtonSx,
  referenceSx,
} from "@/components/features/Projects/FindingTicketCell/constants";
import { variantOf } from "@/components/features/Projects/FindingTicketCell/helpers";
import type { Props } from "@/components/features/Projects/FindingTicketCell/types";
import { useFindingActions } from "@/components/features/Projects/findingActions";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { NO_VALUE } from "@/constants/display";
import { statusLabel } from "@/constants/tickets";

export const FindingTicketCell = memo<Props>(
  ({ kind, findingKey, linkedTicket, actionable }) => {
    const { t } = useTranslation();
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
