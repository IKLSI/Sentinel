import AddOutlined from "@mui/icons-material/AddOutlined";
import Button from "@mui/material/Button";
import { getRouteApi } from "@tanstack/react-router";
import type React from "react";
import { useCallback, useMemo } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { ExportButton } from "@/components/ui/common/ExportButton";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { ListPanel } from "@/components/ui/common/ListPanel";
import {
  LIST_TOOLBAR_BUTTON_SX,
  LIST_TOOLBAR_SECONDARY_BUTTON_SX,
} from "@/components/ui/common/ListToolbar";
import { DeleteModal } from "@/components/ui/common/modal/DeleteModal";
import { Pagination } from "@/components/ui/common/table/Pagination";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { useT } from "@/contexts/I18nContext";
import { useProjectOptionsQuery } from "@/domains/projects/queries";
import { useUserOptionsQuery } from "@/domains/users/queries";
import { CreateTicketModal } from "@/features/tickets/pages/TicketsPage/components/CreateTicketModal";
import { EditTicketModal } from "@/features/tickets/pages/TicketsPage/components/EditTicketModal";
import { TicketsTable } from "@/features/tickets/pages/TicketsPage/components/TicketsTable";
import { TicketsToolbar } from "@/features/tickets/pages/TicketsPage/components/TicketsToolbar";
import {
  criterionFromSearch,
  searchFromCriterion,
} from "@/features/tickets/pages/TicketsPage/filterParams";
import {
  useCreateTicketDialog,
  useDeleteTicketDialog,
  useEditTicketDialog,
  useTicketsListing,
} from "@/features/tickets/pages/TicketsPage/hooks";
import { pluralKey } from "@/helpers/plural";
import { useConsumeSearchFlag } from "@/hooks/useConsumeSearchFlag";
import { useQueryErrorSnackbar } from "@/hooks/useQueryErrorSnackbar";

const routeApi = getRouteApi("/_authenticated/tickets/");

export const TicketsPage: React.FC = () => {
  const t = useT();
  const navigate = routeApi.useNavigate();
  const searchParams = routeApi.useSearch();
  const { openCreate } = searchParams;
  const criterion = useMemo(
    () => criterionFromSearch(searchParams),
    [searchParams],
  );
  const navigateToCriterion = useCallback(
    (next: FilterCriterion | null) => {
      navigate({
        search: (previous) => ({ ...previous, ...searchFromCriterion(next) }),
        replace: true,
      });
    },
    [navigate],
  );
  const listing = useTicketsListing(criterion, navigateToCriterion);
  const { pagination, ticketsQuery } = listing;

  const { data: projectsData } = useProjectOptionsQuery();
  const projects = useMemo(() => projectsData ?? [], [projectsData]);
  const { data: usersData } = useUserOptionsQuery();
  const users = useMemo(() => usersData ?? [], [usersData]);

  const createDialog = useCreateTicketDialog();
  const editDialog = useEditTicketDialog();
  const deleteDialog = useDeleteTicketDialog();
  const openCreateDialog = createDialog.openDialog;

  const tickets = ticketsQuery.data ?? null;
  const loading = ticketsQuery.isLoading;
  const initialLoading = loading && !tickets;
  const error = ticketsQuery.error;
  const totalCount = tickets?.totalCount ?? 0;

  useQueryErrorSnackbar(!!error, "tickets.list.load_error");

  useConsumeSearchFlag("openCreate", openCreate, openCreateDialog);

  return (
    <>
      <PageContainer>
        <TicketsToolbar
          search={listing.search}
          onSearchChange={listing.handleSearchChange}
          criterion={criterion}
          onCriterionChange={listing.handleCriterionChange}
          users={users}
          projects={projects}
          actions={
            <>
              <ExportButton
                onClick={listing.handleExport}
                exporting={listing.exporting}
                label={t("tickets.list.export")}
                sx={LIST_TOOLBAR_SECONDARY_BUTTON_SX}
              />
              <Button
                variant="contained"
                size="small"
                startIcon={<AddOutlined sx={{ fontSize: 14 }} />}
                sx={LIST_TOOLBAR_BUTTON_SX}
                onClick={openCreateDialog}
              >
                {t("tickets.list.new_ticket")}
              </Button>
            </>
          }
        />

        {!initialLoading && error && !tickets ? (
          <LoadErrorState
            onRetry={() => ticketsQuery.refetch()}
            retrying={ticketsQuery.isFetching}
          />
        ) : (
          <ListPanel dimmed={loading && !initialLoading}>
            <TicketsTable
              tickets={tickets?.items ?? []}
              sort={listing.sort}
              onToggleSort={listing.toggleSort}
              onEdit={editDialog.openDialog}
              onDelete={deleteDialog.openDialog}
              hasFiltersApplied={listing.hasFiltersApplied}
              loading={initialLoading}
            />

            {!initialLoading && (
              <Pagination
                page={pagination.page}
                totalPages={tickets?.totalPages ?? 1}
                total={totalCount}
                onChange={pagination.setPage}
                pageSize={pagination.pageSize}
                onPageSizeChange={pagination.setPageSize}
                countLabel={t(pluralKey("tickets.list.count", totalCount))}
              />
            )}
          </ListPanel>
        )}
      </PageContainer>

      <CreateTicketModal
        open={createDialog.open}
        onClose={createDialog.closeDialog}
        register={createDialog.register}
        errors={createDialog.errors}
        projects={projects}
        users={users}
        submitting={createDialog.submitting}
        onSubmit={createDialog.submit}
        createAnother={createDialog.createAnother}
        onCreateAnotherChange={createDialog.setCreateAnother}
      />

      <EditTicketModal
        open={editDialog.open}
        onClose={editDialog.closeDialog}
        register={editDialog.register}
        errors={editDialog.errors}
        projects={projects}
        users={users}
        saving={editDialog.saving}
        onSubmit={editDialog.submit}
      />

      <DeleteModal
        open={!!deleteDialog.target}
        onClose={deleteDialog.closeDialog}
        onConfirm={deleteDialog.confirm}
        loading={deleteDialog.deleting}
        title={t("tickets.list.delete_title")}
        irreversible
      >
        {t("tickets.list.delete_prefix")}
        <strong>{deleteDialog.target?.reference}</strong>
        {t("tickets.list.delete_suffix")}
      </DeleteModal>
    </>
  );
};
