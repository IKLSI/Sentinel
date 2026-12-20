import type { User } from "@/domains/users/types";
import type { UserRole } from "@/enums";

export interface Props {
  member: User;
  isCurrentUser: boolean;
  busy: boolean;
  onToggleAccessStatus: (member: User) => void;
  onRoleChange: (member: User, role: UserRole) => void;
}
