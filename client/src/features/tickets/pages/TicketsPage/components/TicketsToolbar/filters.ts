import type {
  FilterBuilderLabels,
  FilterFieldDefinition,
} from "@/components/ui/forms/FilterBuilder/types";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";
import {
  PRIORITY_LABEL_KEYS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TICKET_TYPES,
  TYPE_LABEL_KEYS,
  STATUS_LABEL_KEYS,
} from "@/constants/tickets";
import {
  TICKET_FILTER_FIELDS,
  UNSET_FILTER_VALUE,
} from "@/features/tickets/pages/TicketsPage/filterParams";
import { buildFilterLabels } from "@/components/ui/forms/FilterBuilder/labels";
import { labelledOptions } from "@/components/ui/forms/FilterBuilder/options";
import type { Translate } from "@/contexts/I18nContext";

export const buildTicketFilterFields = (
  t: Translate,
  users: UserOption[],
  projects: ProjectOption[],
): FilterFieldDefinition[] => [
  {
    key: TICKET_FILTER_FIELDS.priority,
    label: t("tickets.list.filter_priority"),
    options: labelledOptions(t, TICKET_PRIORITIES, PRIORITY_LABEL_KEYS),
  },
  {
    key: TICKET_FILTER_FIELDS.status,
    label: t("tickets.list.filter_status"),
    options: labelledOptions(t, TICKET_STATUSES, STATUS_LABEL_KEYS),
  },
  {
    key: TICKET_FILTER_FIELDS.type,
    label: t("tickets.list.filter_type"),
    options: labelledOptions(t, TICKET_TYPES, TYPE_LABEL_KEYS),
  },
  {
    key: TICKET_FILTER_FIELDS.assignedTo,
    label: t("tickets.list.filter_assignee"),
    options: [
      { value: UNSET_FILTER_VALUE, label: t("tickets.list.unassigned") },
      ...users.map((user) => ({
        value: user.id,
        label: user.name,
      })),
    ],
  },
  {
    key: TICKET_FILTER_FIELDS.project,
    label: t("tickets.list.filter_project"),
    options: [
      { value: UNSET_FILTER_VALUE, label: t("tickets.list.no_project") },
      ...projects.map((project) => ({
        value: project.id,
        label: project.name,
      })),
    ],
  },
];

export const buildTicketFilterLabels = (t: Translate): FilterBuilderLabels =>
  buildFilterLabels(t, "tickets.list.filter_");
