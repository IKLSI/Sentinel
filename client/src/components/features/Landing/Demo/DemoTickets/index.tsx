import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FIRST_PAGE } from "@/components/features/Landing/Demo/DemoTickets/constants";
import { noop } from "@/components/features/Landing/Demo/DemoTickets/helpers";
import { DEMO_PROJECT_OPTIONS } from "@/components/features/Landing/Demo/fixtures/projects";
import {
  DEMO_TICKETS,
  DEMO_TICKETS_TOTAL,
  DEMO_TICKETS_TOTAL_PAGES,
  DEMO_USERS,
} from "@/components/features/Landing/Demo/fixtures/tickets";
import { selectDemoTickets } from "@/components/features/Landing/Demo/ticketList";
import { TicketsTable } from "@/components/features/Tickets/TicketsTable";
import { TicketsToolbar } from "@/components/features/Tickets/TicketsToolbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { ListPanel } from "@/components/ui/common/ListPanel";
import { Pagination } from "@/components/ui/common/table/Pagination";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { SortDirection, TicketSortField } from "@/enums";
import { pluralKey } from "@/helpers/plural";
import { useSortState } from "@/hooks/useSortState";

export const DemoTickets: React.FC = () => {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [criterion, setCriterion] = useState<FilterCriterion | null>(null);
  const [sort, toggleSort] = useSortState<TicketSortField>({
    col: TicketSortField.Priority,
    dir: SortDirection.Desc,
  });

  const tickets = useMemo(
    () => selectDemoTickets(DEMO_TICKETS, search, criterion, sort),
    [search, criterion, sort],
  );

  const hasFiltersApplied = !!search.trim() || !!criterion;
  const total = hasFiltersApplied ? tickets.length : DEMO_TICKETS_TOTAL;

  return (
    <PageContainer sx={{ height: "100%", boxSizing: "border-box" }}>
      <TicketsToolbar
        search={search}
        onSearchChange={setSearch}
        criterion={criterion}
        onCriterionChange={setCriterion}
        users={DEMO_USERS}
        projects={DEMO_PROJECT_OPTIONS}
      />

      <ListPanel>
        <TicketsTable
          tickets={tickets}
          sort={sort}
          onToggleSort={toggleSort}
          onEdit={noop}
          onDelete={noop}
          hasFiltersApplied={hasFiltersApplied}
        />

        <Pagination
          page={FIRST_PAGE}
          totalPages={hasFiltersApplied ? FIRST_PAGE : DEMO_TICKETS_TOTAL_PAGES}
          total={total}
          onChange={noop}
          countLabel={t(pluralKey("tickets.list.count", total))}
        />
      </ListPanel>
    </PageContainer>
  );
};
