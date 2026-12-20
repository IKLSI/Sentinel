import type React from "react";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import type { Props } from "@/components/routes/App/Dashboard/_components/ListCardSkeleton/types";
import { ListSkeleton } from "@/components/ui/common/feedback/ListSkeleton";

export const ListCardSkeleton: React.FC<Props> = ({ title }) => (
  <DashboardCard title={title} scrollable={false}>
    <ListSkeleton rows={4} rowHeight={48} />
  </DashboardCard>
);
