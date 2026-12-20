import type { UrgentTicket } from "@/domains/dashboard/types";

export interface Props {
  tickets: UrgentTicket[];
}

export type TicketTab = "urgent" | "unassigned" | "mine";
