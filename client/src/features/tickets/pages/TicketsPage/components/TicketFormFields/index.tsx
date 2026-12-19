import type React from "react";
import { useId } from "react";
import type { FieldError, UseFormRegister } from "react-hook-form";
import Box from "@mui/material/Box";
import { FormSelectField } from "@/components/ui/forms/FormSelectField";
import { FormTextField } from "@/components/ui/forms/FormTextField";
import { useT } from "@/contexts/I18nContext";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";
import {
  PRIORITY_LABEL_KEYS,
  STATUS_LABEL_KEYS,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TICKET_TYPES,
  TYPE_LABEL_KEYS,
} from "@/constants/tickets";
import { TicketAssignmentFields } from "@/features/tickets/pages/TicketsPage/components/TicketAssignmentFields";
import type { TicketFormFieldsValues } from "@/features/tickets/pages/TicketsPage/schemas";

interface Props {
  register: UseFormRegister<TicketFormFieldsValues>;
  titleError: FieldError | undefined;
  projects: ProjectOption[];
  users: UserOption[];
  noProjectLabel: string;
  withStatus?: boolean;
  titlePlaceholder?: string;
  descriptionPlaceholder?: string;
}

export const TicketFormFields: React.FC<Props> = ({
  register,
  titleError,
  projects,
  users,
  noProjectLabel,
  withStatus = false,
  titlePlaceholder,
  descriptionPlaceholder,
}) => {
  const t = useT();
  const fieldId = useId();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      <FormTextField
        id={`${fieldId}-title`}
        label={t("tickets.list.field_title")}
        registration={register("title")}
        error={titleError}
        t={t}
        autoFocus
        required
        placeholder={titlePlaceholder}
      />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: withStatus ? "1fr 1fr 1fr" : "1fr 1fr",
          gap: "14px",
        }}
      >
        <FormSelectField
          id={`${fieldId}-priority`}
          label={t("tickets.list.field_priority")}
          registration={register("priority")}
        >
          {TICKET_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {t(PRIORITY_LABEL_KEYS[priority])}
            </option>
          ))}
        </FormSelectField>
        {withStatus && (
          <FormSelectField
            id={`${fieldId}-status`}
            label={t("tickets.list.field_status")}
            registration={register("status")}
          >
            {TICKET_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(STATUS_LABEL_KEYS[status])}
              </option>
            ))}
          </FormSelectField>
        )}
        <FormSelectField
          id={`${fieldId}-type`}
          label={t("tickets.list.field_type")}
          registration={register("type")}
        >
          {TICKET_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(TYPE_LABEL_KEYS[type])}
            </option>
          ))}
        </FormSelectField>
      </Box>
      <TicketAssignmentFields
        fieldId={fieldId}
        projectRegistration={register("projectId")}
        assigneeRegistration={register("assignedToId")}
        projects={projects}
        users={users}
        noProjectLabel={noProjectLabel}
      />
      <FormTextField
        id={`${fieldId}-description`}
        label={t("tickets.list.field_description")}
        registration={register("description")}
        multiline
        rows={5}
        placeholder={descriptionPlaceholder}
      />
    </Box>
  );
};
