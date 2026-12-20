import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { EditTicketFormValues } from "@/components/features/Tickets/schemas";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";

export interface Props {
  open: boolean;
  onClose: () => void;
  register: UseFormRegister<EditTicketFormValues>;
  errors: FieldErrors<EditTicketFormValues>;
  projects: ProjectOption[];
  users: UserOption[];
  saving: boolean;
  onSubmit: () => void;
}
