import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { getQueryOptions } from "@/domains/helpers";
import { ticketKeys } from "@/domains/tickets/constants";
import type {
  Ticket,
  TicketFilters,
  TicketPagedResult,
  UnassignedCriticalTicketCount,
} from "@/domains/tickets/types";

export const ticketsQueryOptions = (filters: TicketFilters) =>
  getQueryOptions<TicketPagedResult>(
    ROUTES_API.api.tickets.__path,
    ticketKeys.list(filters),
    {},
    filters,
  );

export const useTicketsQuery = (filters: TicketFilters, enabled = true) =>
  useQuery({
    ...ticketsQueryOptions(filters),
    enabled,
    placeholderData: keepPreviousData,
  });

export const ticketQueryOptions = (id: string) =>
  getQueryOptions<Ticket>(
    ROUTES_API.api.tickets[":id"].__path,
    ticketKeys.detail(id),
    { id },
  );

export const useTicketQuery = (id: string | undefined) =>
  useQuery({ ...ticketQueryOptions(id ?? ""), enabled: !!id });

export const useUnassignedCriticalTicketCountQuery = () =>
  useQuery(
    getQueryOptions<UnassignedCriticalTicketCount>(
      ROUTES_API.api.tickets.unassignedCriticalCount.__path,
      ticketKeys.unassignedCriticalCount(),
    ),
  );
