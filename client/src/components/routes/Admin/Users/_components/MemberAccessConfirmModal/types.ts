import type { User } from "@/domains/users/types";
import type { UserRole } from "@/enums";

export type PendingMemberChange =
  | { kind: "suspend"; member: User }
  | { kind: "role"; member: User; role: UserRole };

export interface Props {
  change: PendingMemberChange | null;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}
