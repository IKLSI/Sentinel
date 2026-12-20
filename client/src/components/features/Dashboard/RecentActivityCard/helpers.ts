import { TONE_COLORS } from "@/components/features/Dashboard/RecentActivityCard/constants";
import type { ActivityItem } from "@/domains/dashboard/types";

export const toneColor = (item: ActivityItem) =>
  TONE_COLORS[item.color] ?? TONE_COLORS.accent;

export const activityKey = (item: ActivityItem) =>
  `${item.timestamp}-${item.type ?? ""}-${item.ticketId ?? ""}-${item.projectId ?? ""}`;
