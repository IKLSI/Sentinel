import type { AvailableRepo } from "@/domains/projects/types";

export interface Props {
  loading: boolean;
  error: boolean;
  hasRepos: boolean;
  visible: AvailableRepo[];
  selected: Set<string>;
  onToggle: (url: string) => void;
  emptyTitle: string;
  emptySubtitle: string | undefined;
}
