import type { FieldError, UseFormRegister } from "react-hook-form";
import type { TicketFormFieldsValues } from "@/components/features/Tickets/schemas";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";

export interface Props {
  register: UseFormRegister<TicketFormFieldsValues>;
  titleError: FieldError | undefined;
  projects: ProjectOption[];
  users: UserOption[];
  noProjectLabel: string;
  withStatus?: boolean;
  titlePlaceholder?: string;
  descriptionPlaceholder?: string;
}
