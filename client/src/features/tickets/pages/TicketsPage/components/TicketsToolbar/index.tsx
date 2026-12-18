import type React from "react";
import { useMemo } from "react";
import Box from "@mui/material/Box";
import { useT } from "@/contexts/I18nContext";
import { HelpSearchField } from "@/components/ui/forms/HelpSearchField";
import { FilterBuilder } from "@/components/ui/forms/FilterBuilder";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";
import {
  buildTicketFilterFields,
  buildTicketFilterLabels,
} from "@/features/tickets/pages/TicketsPage/components/TicketsToolbar/filters";

const TOOLBAR_SX = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
  p: "8px",
  mb: "12px",
  flexShrink: 0,
  position: "relative",
  zIndex: 2,
  background: "var(--s1)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
} as const;

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  criterion: FilterCriterion | null;
  onCriterionChange: (criterion: FilterCriterion | null) => void;
  users: UserOption[];
  projects: ProjectOption[];
  actions?: React.ReactNode;
}

export const TicketsToolbar: React.FC<Props> = ({
  search,
  onSearchChange,
  criterion,
  onCriterionChange,
  users,
  projects,
  actions,
}) => {
  const t = useT();
  const filterFields = useMemo(
    () => buildTicketFilterFields(t, users, projects),
    [t, users, projects],
  );
  const filterLabels = useMemo(() => buildTicketFilterLabels(t), [t]);

  return (
    <Box sx={TOOLBAR_SX}>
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

      <Box sx={{ flex: 1 }} />

      {actions}
    </Box>
  );
};
