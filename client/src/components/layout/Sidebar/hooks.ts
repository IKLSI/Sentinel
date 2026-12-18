import { useDashboard } from "@/domains/dashboard/queries";
import type { NavBadge } from "@/components/layout/Sidebar/types";

export const useNavBadgeCount = (badge: NavBadge | undefined) => {
  const { data } = useDashboard();
  if (badge !== "urgentTickets") return 0;
  return (data?.urgentTickets ?? []).filter(
    (ticket) => ticket.priority === "critical" && !ticket.assignedToName,
  ).length;
};
