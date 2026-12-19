import { useUnassignedCriticalTicketCountQuery } from "@/domains/tickets/queries";
import type { NavBadge } from "@/components/layout/Sidebar/types";

export const useNavBadgeCount = (badge: NavBadge | undefined) => {
  const { data } = useUnassignedCriticalTicketCountQuery();
  return badge === "urgentTickets" ? (data?.count ?? 0) : 0;
};
