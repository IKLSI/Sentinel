import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/features/Tickets/TicketAssignmentFields/types";
import { FormSelectField } from "@/components/ui/forms/FormSelectField";

export const TicketAssignmentFields: React.FC<Props> = ({
  fieldId,
  projectRegistration,
  assigneeRegistration,
  projects,
  users,
  noProjectLabel,
}) => {
  const { t } = useTranslation();

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
      <FormSelectField
        key={`projects-${projects.length}`}
        id={`${fieldId}-projectId`}
        label={t("tickets.list.field_project")}
        registration={projectRegistration}
      >
        <option value="">{noProjectLabel}</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </FormSelectField>
      <FormSelectField
        key={`users-${users.length}`}
        id={`${fieldId}-assignedToId`}
        label={t("tickets.list.field_assignee")}
        registration={assigneeRegistration}
      >
        <option value="">{t("tickets.list.unassigned")}</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </FormSelectField>
    </Box>
  );
};
