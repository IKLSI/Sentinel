import type { Ticket } from "@/domains/tickets/types";
import type { TicketSortField } from "@/enums";
import type { SortState } from "@/hooks/useSortState";

export interface Props {
  tickets: Ticket[];
  sort: SortState<TicketSortField>;
  onToggleSort: (col: TicketSortField) => void;
  onEdit: (ticket: Ticket) => void;
  onDelete: (id: string, reference: string) => void;
  hasFiltersApplied: boolean;
  loading?: boolean;
}
