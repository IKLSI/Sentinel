import type { LibraryUpdates } from "@/domains/projects/types";

export interface Props {
  updates: LibraryUpdates;
  pending: boolean;
  onClose: () => void;
  onSubmit: (majorUpdates: string[]) => void;
}
