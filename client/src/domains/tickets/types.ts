import type { components } from "@/types/api.gen";
import type {
  SortDirection,
  TicketPriority,
  TicketSortField,
  TicketStatus,
  TicketType,
} from "@/enums";

export type TicketFinding = components["schemas"]["TicketFindingDto"];

export type Ticket = Omit<
  components["schemas"]["TicketDto"],
  "finding" | "history"
> & {
  finding: TicketFinding | null;
  history: TicketHistory[];
};

export type TicketComment = components["schemas"]["TicketCommentDto"];

export type TicketHistory = Omit<
  components["schemas"]["TicketHistoryDto"],
  | "fromStatus"
  | "toStatus"
  | "fromPriority"
  | "toPriority"
  | "fromType"
  | "toType"
> & {
  fromStatus: TicketStatus | null;
  toStatus: TicketStatus | null;
  fromPriority: TicketPriority | null;
  toPriority: TicketPriority | null;
  fromType: TicketType | null;
  toType: TicketType | null;
};

export type TicketAttachment = components["schemas"]["TicketAttachmentDto"];

export type TicketPagedResult = components["schemas"]["TicketDtoPagedResult"];

export type UnassignedCriticalTicketCount =
  components["schemas"]["UnassignedCriticalTicketCountDto"];

export type CreateTicket = components["schemas"]["CreateTicketDto"];

export type UpdateTicket = components["schemas"]["UpdateTicketDto"];

export type CreateTicketFromFinding =
  components["schemas"]["CreateTicketFromFindingRequest"];

export type CreateComment = components["schemas"]["CreateCommentDto"];

export type TicketCriteriaFilters = {
  priority?: string[];
  status?: string[];
  type?: string[];
  assignedTo?: string[];
  project?: string[];
  search?: string;
};

export type TicketFilters = TicketCriteriaFilters & {
  page?: number;
  pageSize?: number;
  sortBy?: TicketSortField;
  sortDirection?: SortDirection;
};

export type TicketExportFilters = TicketCriteriaFilters;
