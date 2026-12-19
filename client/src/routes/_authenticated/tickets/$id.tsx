import { createFileRoute } from "@tanstack/react-router";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";
import { ticketQueryOptions } from "@/domains/tickets/queries";
import { TicketDetailPage } from "@/features/tickets/pages/TicketDetailPage";

export const Route = createFileRoute("/_authenticated/tickets/$id")({
  loader: ({ context, params }) => {
    prefetchIfAuthenticated(context, ticketQueryOptions(params.id));
  },
  component: TicketDetailPage,
});
