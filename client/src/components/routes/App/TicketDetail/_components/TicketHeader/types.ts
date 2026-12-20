import type { Ticket } from "@/domains/tickets/types";

export interface Props {
  ticket: Ticket;
  onEdit: () => void;
}
