import type { ProjectSummary } from "@/domains/projects/types";

export interface Props {
  project: ProjectSummary;
  onClose: () => void;
}
