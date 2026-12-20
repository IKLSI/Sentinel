import type { FindingTicket } from "@/domains/projects/types";
import type { FindingKind } from "@/enums";

export interface Props {
  kind: FindingKind;
  findingKey: string;
  linkedTicket?: FindingTicket | null;
  actionable: boolean;
}
