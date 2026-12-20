import type { FindingKind } from "@/enums";

export interface FindingActions {
  projectId: string;
  createTicket: (kind: FindingKind, findingKey: string) => void;
  creatingFindingKey: string | null;
  removeSuppression: (suppressionId: string) => void;
  removingSuppressionId: string | null;
}
