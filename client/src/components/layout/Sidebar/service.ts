import type { NavBadge } from "@/components/layout/Sidebar/types";
import { useUnassignedCriticalTicketCountQuery } from "@/domains/tickets/queries";

export const useNavBadgeCount = (badge: NavBadge | undefined) => {
  const { data } = useUnassignedCriticalTicketCountQuery();
  return badge === "urgentTickets" ? (data?.count ?? 0) : 0;
};
