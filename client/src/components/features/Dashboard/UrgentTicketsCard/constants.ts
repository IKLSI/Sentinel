import {
  DASHBOARD_ITEM_TITLE_SX,
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
} from "@/components/features/Dashboard/constants";
import type { TicketTab } from "@/components/features/Dashboard/UrgentTicketsCard/types";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import type { UrgentTicket } from "@/domains/dashboard/types";
import { TicketPriority } from "@/enums";

export const TABS: TicketTab[] = ["urgent", "unassigned", "mine"];

export const TAB_LABEL_KEYS: Record<TicketTab, string> = {
  urgent: "dashboard.tickets.tab_urgent",
  unassigned: "dashboard.tickets.tab_unassigned",
  mine: "dashboard.tickets.tab_mine",
};

export const TAB_TONES: Record<TicketTab, string> = {
  urgent: "var(--red)",
  unassigned: "var(--orange)",
  mine: "var(--accent)",
};

export const URGENT_PRIORITIES = new Set<UrgentTicket["priority"]>([
  TicketPriority.Critical,
  TicketPriority.High,
]);

export const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

export const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) auto`,
  alignItems: "center",
  columnGap: "12px",
} as const;

export const TITLE_SX = {
  ...DASHBOARD_ITEM_TITLE_SX,
  ...TEXT_ELLIPSIS_SX,
} as const;

const AVATAR_SX = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
} as const;

export const ASSIGNEE_SX = {
  ...AVATAR_SX,
  background: "var(--accent-subtle)",
  color: "var(--accent)",
  fontWeight: 700,
  fontSize: "10.5px",
} as const;

export const UNASSIGNED_SX = {
  ...AVATAR_SX,
  border: "1.5px dashed var(--border2)",
  color: "var(--muted2)",
} as const;
