import type { AvailableRepo } from "@/domains/projects/types";

export interface Props {
  repo: AvailableRepo;
  isSelected: boolean;
  onToggle: (url: string) => void;
}
