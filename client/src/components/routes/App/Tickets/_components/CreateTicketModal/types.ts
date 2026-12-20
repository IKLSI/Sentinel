import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateTicketFormValues } from "@/components/features/Tickets/schemas";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";

export interface Props {
  open: boolean;
  onClose: () => void;
  register: UseFormRegister<CreateTicketFormValues>;
  errors: FieldErrors<CreateTicketFormValues>;
  projects: ProjectOption[];
  users: UserOption[];
  submitting: boolean;
  onSubmit: () => void;
  createAnother: boolean;
  onCreateAnotherChange: (v: boolean) => void;
}
