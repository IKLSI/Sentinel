import { UserRole } from "@/enums";

export const USER_ROLES: UserRole[] = Object.values(UserRole);

export const ROLE_LABEL_KEYS: Record<UserRole, string> = {
  [UserRole.Admin]: "profile.role.admin",
  [UserRole.Developer]: "profile.role.developer",
};
