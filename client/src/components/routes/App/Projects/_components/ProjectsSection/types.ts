import type { SectionKey } from "@/components/features/Projects/projectSections";
import type {
  ProjectSearchMatch,
  ProjectSummary,
  ScanProgress,
} from "@/domains/projects/types";
import type { SortState } from "@/hooks/useSortState";

export interface Props {
  grade: SectionKey;
  items: ProjectSummary[];
  collapsed: boolean;
  onToggleCollapsed: () => void;
  scanningIds: ReadonlySet<string>;
  matchesById?: Map<string, ProjectSearchMatch>;
  progressById: Map<string, ScanProgress>;
  onEdit: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
  onScan: (id: string) => void;
  onCancelScan: (id: string) => void;
  sort: SortState<string>;
  onToggleSort: (col: string) => void;
}
