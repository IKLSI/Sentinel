import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import type React from "react";
import { useTranslation } from "react-i18next";

import { TicketFormFields } from "@/components/features/Tickets/TicketFormFields";
import type { Props } from "@/components/routes/App/Tickets/_components/CreateTicketModal/types";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";

export const CreateTicketModal: React.FC<Props> = ({
  open,
  onClose,
  register,
  errors,
  projects,
  users,
  submitting,
  onSubmit,
  createAnother,
  onCreateAnotherChange,
}) => {
  const { t } = useTranslation();

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={t("tickets.list.create_title")}
      actions={
        <>
          <FormControlLabel
            label={t("tickets.list.create_another")}
            sx={{
              mr: "auto",
              ml: 0,
              gap: "4px",
              "& .MuiFormControlLabel-label": {
                fontSize: "11px",
                fontWeight: 600,
                color: "var(--muted2)",
              },
            }}
            control={
              <Checkbox
                size="small"
                checked={createAnother}
                onChange={(e) => onCreateAnotherChange(e.target.checked)}
                sx={{ p: 0 }}
              />
            }
          />
          <ModalActions
            onCancel={onClose}
            onConfirm={onSubmit}
            pending={submitting}
            confirmLabel={t("tickets.list.create_submit")}
          />
        </>
      }
    >
      <TicketFormFields
        register={register}
        titleError={errors.title}
        projects={projects}
        users={users}
        noProjectLabel={t("tickets.list.no_project")}
        titlePlaceholder={t("tickets.list.title_placeholder")}
        descriptionPlaceholder={t("tickets.list.description_placeholder")}
      />
    </AppModal>
  );
};
