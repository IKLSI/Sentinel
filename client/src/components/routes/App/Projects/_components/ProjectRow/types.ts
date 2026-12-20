import type {
  ProjectSearchMatch,
  ProjectSummary,
  ScanProgress,
} from "@/domains/projects/types";

export interface Props {
  project: ProjectSummary;
  onEdit: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
  onScan: (id: string) => void;
  onCancelScan: (id: string) => void;
  isScanning: boolean;
  dependencyMatch?: ProjectSearchMatch;
  scanProgress?: ScanProgress;
}
