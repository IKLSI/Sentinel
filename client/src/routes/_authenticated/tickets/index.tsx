import { createFileRoute } from "@tanstack/react-router";
import { ticketsQueryOptions } from "@/domains/tickets/queries";
import { TicketsPage } from "@/features/tickets/pages/TicketsPage";
import {
  criterionFromSearch,
  initialTicketsListParams,
  sanitizeTicketFiltersSearch,
  type TicketFiltersSearch,
} from "@/features/tickets/pages/TicketsPage/filterParams";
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
