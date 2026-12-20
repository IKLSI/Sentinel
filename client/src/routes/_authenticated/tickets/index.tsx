import { createFileRoute } from "@tanstack/react-router";
import {
  criterionFromSearch,
  initialTicketsListParams,
  sanitizeTicketFiltersSearch,
  type TicketFiltersSearch,
} from "@/components/features/Tickets/filterParams";
import { TicketsPage } from "@/components/routes/App/Tickets";
import { ticketsQueryOptions } from "@/domains/tickets/queries";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

type TicketsSearch = TicketFiltersSearch & {
  openCreate?: boolean;
};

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
