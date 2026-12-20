import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/features/Tickets/EditTicketModal/types";
import { TicketFormFields } from "@/components/features/Tickets/TicketFormFields";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";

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
  const { t } = useTranslation();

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
