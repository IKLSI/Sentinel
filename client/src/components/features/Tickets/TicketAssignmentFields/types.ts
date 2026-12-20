import type { UseFormRegisterReturn } from "react-hook-form";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";

export interface Props {
  fieldId: string;
  projectRegistration: UseFormRegisterReturn;
  assigneeRegistration: UseFormRegisterReturn;
  projects: ProjectOption[];
  users: UserOption[];
  noProjectLabel: string;
}
