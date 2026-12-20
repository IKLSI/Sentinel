import type { Ticket } from "@/domains/tickets/types";

export interface Props {
  ticket: Ticket;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string, reference: string) => void;
}
