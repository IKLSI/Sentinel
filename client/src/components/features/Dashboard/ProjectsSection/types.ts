import type { ProjectHealth } from "@/domains/dashboard/types";

export interface Props {
  projects: ProjectHealth[];
  gradeThresholds: number[];
}
