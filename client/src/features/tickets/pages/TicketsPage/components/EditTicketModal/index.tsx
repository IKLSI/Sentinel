import type React from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import { useT } from "@/contexts/I18nContext";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";
import { TicketFormFields } from "@/features/tickets/pages/TicketsPage/components/TicketFormFields";
import type { EditTicketFormValues } from "@/features/tickets/pages/TicketsPage/schemas";

interface Props {
  open: boolean;
  onClose: () => void;
  register: UseFormRegister<EditTicketFormValues>;
  errors: FieldErrors<EditTicketFormValues>;
  projects: ProjectOption[];
  users: UserOption[];
  saving: boolean;
  onSubmit: () => void;
}

export const EditTicketModal: React.FC<Props> = ({
  open,
  onClose,
  register,
  errors,
  projects,
  users,
  saving,
  onSubmit,
}) => {
  const t = useT();

  return (
    <AppModal
      open={open}
      onClose={onClose}
      pending={saving}
      title={t("tickets.list.edit_title")}
      actions={
        <ModalActions
          onCancel={onClose}
          onConfirm={onSubmit}
          pending={saving}
          confirmLabel={t("common.save")}
        />
      }
    >
      <TicketFormFields
        register={register}
        titleError={errors.title}
        projects={projects}
        users={users}
        noProjectLabel={t("tickets.list.unassigned")}
        withStatus
      />
    </AppModal>
  );
};
