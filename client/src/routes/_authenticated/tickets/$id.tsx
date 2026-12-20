import { createFileRoute } from "@tanstack/react-router";
import { TicketDetailPage } from "@/components/routes/App/TicketDetail";
import { ticketQueryOptions } from "@/domains/tickets/queries";
import { prefetchIfAuthenticated } from "@/helpers/routePrefetch";

export const Route = createFileRoute("/_authenticated/tickets/$id")({
  loader: ({ context, params }) => {
    prefetchIfAuthenticated(context, ticketQueryOptions(params.id));
  },
  component: TicketDetailPage,
});
