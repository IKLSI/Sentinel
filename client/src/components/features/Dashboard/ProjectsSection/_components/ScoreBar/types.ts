import type { ProjectHealth } from "@/domains/dashboard/types";

export interface Props {
  project: ProjectHealth;
  gradeThresholds: number[];
}
