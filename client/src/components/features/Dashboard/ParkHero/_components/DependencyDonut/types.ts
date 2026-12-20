import type { DEPENDENCY_STATUS_COLORS } from "@/components/features/Dashboard/constants";
import type { ParkOverview } from "@/domains/dashboard/types";

export type DependencyStatusKey = keyof typeof DEPENDENCY_STATUS_COLORS;

export interface Props {
  dependencies: ParkOverview["dependencies"];
}
