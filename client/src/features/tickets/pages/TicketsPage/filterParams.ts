import { createFilterSearchParams } from "@/components/ui/forms/FilterBuilder/searchParams";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TICKET_TYPES,
} from "@/constants/tickets";
import type {
  TicketCriteriaFilters,
  TicketFilters,
} from "@/domains/tickets/types";
import { SortDirection, TicketSortField } from "@/enums";
import { DEFAULT_PAGE_SIZE, FIRST_PAGE } from "@/hooks/usePagination";
import { buildListParams } from "@/hooks/useServerListing";
import type { SortState } from "@/hooks/useSortState";

export const TICKET_FILTER_FIELDS = {
  priority: "priority",
  status: "status",
  type: "type",
  assignedTo: "assignedTo",
  project: "project",
} as const;

export const UNSET_FILTER_VALUE = "none";

export const TICKETS_DEFAULT_SORT: SortState<TicketSortField> = {
  col: TicketSortField.Priority,
  dir: SortDirection.Desc,
};

type TicketFilterField =
  (typeof TICKET_FILTER_FIELDS)[keyof typeof TICKET_FILTER_FIELDS];

export type TicketFiltersSearch = Partial<Record<TicketFilterField, string>>;

export const {
  criterionFromSearch,
  searchFromCriterion,
  sanitizeSearch: sanitizeTicketFiltersSearch,
  queryFromCriterion,
} = createFilterSearchParams<TicketFilterField, TicketCriteriaFilters>(
  TICKET_FILTER_FIELDS,
  {
    priority: TICKET_PRIORITIES,
    status: TICKET_STATUSES,
    type: TICKET_TYPES,
  },
);

export const initialTicketsListParams = (
  criterion: FilterCriterion | null,
): TicketFilters =>
  buildListParams({
    page: FIRST_PAGE,
    pageSize: DEFAULT_PAGE_SIZE,
    sort: TICKETS_DEFAULT_SORT,
    search: "",
    criteria: queryFromCriterion(criterion),
  });
