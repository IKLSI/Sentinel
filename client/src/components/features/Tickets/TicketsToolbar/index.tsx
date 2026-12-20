import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  buildTicketFilterFields,
  buildTicketFilterLabels,
} from "@/components/features/Tickets/TicketsToolbar/filters";
import type { Props } from "@/components/features/Tickets/TicketsToolbar/types";
import { ListToolbar } from "@/components/ui/common/ListToolbar";
import { FilterBuilder } from "@/components/ui/forms/FilterBuilder";
import { HelpSearchField } from "@/components/ui/forms/HelpSearchField";

export const TicketsToolbar: React.FC<Props> = ({
  search,
  onSearchChange,
  criterion,
  onCriterionChange,
  users,
  projects,
  actions,
}) => {
  const { t } = useTranslation();
  const filterFields = useMemo(
    () => buildTicketFilterFields(t, users, projects),
    [t, users, projects],
  );
  const filterLabels = useMemo(() => buildTicketFilterLabels(t), [t]);

  return (
    <ListToolbar actions={actions}>
      <HelpSearchField
        value={search}
        onChange={onSearchChange}
        placeholder={t("tickets.search.placeholder")}
        width="290px"
        helpLabel={t("tickets.search.help.label")}
        helpTitle={t("tickets.search.help.title")}
        helpItems={[
          t("tickets.search.help.title_field"),
          t("tickets.search.help.description"),
          t("tickets.search.help.comments"),
        ]}
      />

      <FilterBuilder
        fields={filterFields}
        value={criterion}
        onChange={onCriterionChange}
        labels={filterLabels}
      />
    </ListToolbar>
  );
};
