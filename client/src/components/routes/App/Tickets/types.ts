import type { TicketFiltersSearch } from "@/components/features/Tickets/filterParams";

export type TicketsSearch = TicketFiltersSearch & {
  openCreate?: boolean;
};
