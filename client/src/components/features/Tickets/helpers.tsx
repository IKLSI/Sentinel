import type React from "react";
import { TYPE_ICONS } from "@/constants/tickets";
import type { Ticket, UpdateTicket } from "@/domains/tickets/types";
import type { TicketType } from "@/enums";

export const toTicketRestore = (ticket: Ticket): UpdateTicket => ({
  title: ticket.title,
  description: ticket.description,
  priority: ticket.priority,
  type: ticket.type,
  status: ticket.status,
  projectId: ticket.projectId,
  assignedToId: ticket.assignedToId,
  clearProject: !ticket.projectId,
  clearAssignee: !ticket.assignedToId,
});

export const typeIconOf = (type: TicketType): React.ReactElement => {
  const Icon = TYPE_ICONS[type];
  return <Icon sx={{ fontSize: 12 }} />;
};
