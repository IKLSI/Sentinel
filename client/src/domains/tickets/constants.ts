import type { TicketFilters } from "@/domains/tickets/types";

export const ticketKeys = {
  all: ["tickets"] as const,
  lists: () => [...ticketKeys.all, "list"] as const,
  list: (filters: TicketFilters) => [...ticketKeys.lists(), filters] as const,
  details: () => [...ticketKeys.all, "detail"] as const,
  detail: (id: string) => [...ticketKeys.details(), id] as const,
  unassignedCriticalCount: () =>
    [...ticketKeys.all, "unassigned-critical-count"] as const,
};

export const TICKETS_EXPORT_FALLBACK_FILE = "tickets.xlsx";
