import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { getQueryOptions } from "@/domains/helpers";
import { useHiddenDeletions } from "@/domains/pendingDeletions";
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

const withoutHidden = (
  page: TicketPagedResult,
  hiddenIds: ReadonlySet<string>,
): TicketPagedResult => {
  const items = page.items.filter((ticket) => !hiddenIds.has(ticket.id));
  return {
    ...page,
    items,
    totalCount: page.totalCount - (page.items.length - items.length),
  };
};

export const useTicketsQuery = (filters: TicketFilters, enabled = true) => {
  const hiddenIds = useHiddenDeletions();
  return useQuery({
    ...ticketsQueryOptions(filters),
    enabled,
    placeholderData: keepPreviousData,
    select: useCallback(
      (page: TicketPagedResult) => withoutHidden(page, hiddenIds),
      [hiddenIds],
    ),
  });
};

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
