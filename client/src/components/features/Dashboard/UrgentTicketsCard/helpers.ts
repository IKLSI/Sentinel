import { URGENT_PRIORITIES } from "@/components/features/Dashboard/UrgentTicketsCard/constants";
import type { TicketTab } from "@/components/features/Dashboard/UrgentTicketsCard/types";
import type { UrgentTicket } from "@/domains/dashboard/types";

export const filterTickets = (
  tickets: UrgentTicket[],
  tab: TicketTab,
  userId: string | undefined,
) => {
  switch (tab) {
    case "urgent":
      return tickets.filter((ticket) => URGENT_PRIORITIES.has(ticket.priority));
    case "unassigned":
      return tickets.filter((ticket) => !ticket.assignedToId);
    case "mine":
      return tickets.filter(
        (ticket) => userId !== undefined && ticket.assignedToId === userId,
      );
  }
};
