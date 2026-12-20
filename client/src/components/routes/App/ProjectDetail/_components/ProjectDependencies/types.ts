import type { Dependency } from "@/domains/projects/types";

export interface Props {
  projectId: string;
  vulnerableDependencies: Dependency[];
}
