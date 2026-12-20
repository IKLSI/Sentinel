import { createFileRoute } from "@tanstack/react-router";
import {
  criterionFromSearch,
  initialTicketsListParams,
  sanitizeTicketFiltersSearch,
} from "@/components/features/Tickets/filterParams";
import { TicketsPage } from "@/components/routes/App/Tickets";
import type { TicketsSearch } from "@/components/routes/App/Tickets/types";
import { ticketsQueryOptions } from "@/domains/tickets/queries";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

export const Route = createFileRoute("/_authenticated/tickets/")({
  validateSearch: (search: Record<string, unknown>): TicketsSearch => ({
    openCreate: search.openCreate === true ? true : undefined,
    ...sanitizeTicketFiltersSearch(search),
  }),
  loaderDeps: ({ search }) => ({ criterion: criterionFromSearch(search) }),
  loader: ({ context, deps }) => {
    prefetchIfAuthenticated(
      context,
      ticketsQueryOptions(initialTicketsListParams(deps.criterion)),
    );
  },
  component: TicketsPage,
});
