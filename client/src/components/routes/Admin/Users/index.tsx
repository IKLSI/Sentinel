import PersonAddOutlined from "@mui/icons-material/PersonAddOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import Button from "@mui/material/Button";
import { getRouteApi } from "@tanstack/react-router";
import type React from "react";
import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { PageContainer } from "@/components/layout/PageContainer";
import { InviteModal } from "@/components/routes/Admin/Users/_components/InviteModal";
import { MemberAccessConfirmModal } from "@/components/routes/Admin/Users/_components/MemberAccessConfirmModal";
import { MembersTable } from "@/components/routes/Admin/Users/_components/MembersTable";
import {
  buildUserFilterFields,
  buildUserFilterLabels,
  criterionFromSearch,
  searchFromCriterion,
} from "@/components/routes/Admin/Users/filterParams";
import {
  useMemberAccessChanges,
  useMembersListing,
} from "@/components/routes/Admin/Users/hooks";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { ListPanel } from "@/components/ui/common/ListPanel";
import { ListToolbar } from "@/components/ui/common/ListToolbar";
import { LIST_TOOLBAR_BUTTON_SX } from "@/components/ui/common/ListToolbar/constants";
import { Pagination } from "@/components/ui/common/table/Pagination";
import { FilterBuilder } from "@/components/ui/forms/FilterBuilder";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { HelpSearchField } from "@/components/ui/forms/HelpSearchField";
import { pluralKey } from "@/helpers/plural";
import { useAuth } from "@/hooks/useAuth";
import { useQueryErrorSnackbar } from "@/hooks/useQueryErrorSnackbar";

const routeApi = getRouteApi("/_authenticated/_admin/users");

export const UsersPage: React.FC = () => {
  const navigate = routeApi.useNavigate();
  const searchParams = routeApi.useSearch();
  const { user } = useAuth();
  const { t } = useTranslation();
  const [inviteOpen, setInviteOpen] = useState(false);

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

  const {
    memberSearch,
    handleSearchChange,
    handleCriterionChange,
    pagination,
    sort,
    toggleSort,
    usersQuery,
  } = useMembersListing(criterion, navigateToCriterion);
  const accessChanges = useMemberAccessChanges();

  const members = usersQuery.data?.items ?? [];
  const totalMembers = usersQuery.data?.totalCount ?? 0;
  const totalPages = Math.max(1, usersQuery.data?.totalPages ?? 1);
  const loadingMembers = usersQuery.isLoading;
  const loadFailed = !!usersQuery.error;

  useQueryErrorSnackbar(loadFailed, "settings.members.load_error");

  return (
    <>
      <PageContainer>
        <ListToolbar
          actions={
            <Button
              variant="contained"
              size="small"
              onClick={() => setInviteOpen(true)}
              startIcon={<PersonAddOutlined sx={{ fontSize: 14 }} />}
              sx={{ ...LIST_TOOLBAR_BUTTON_SX, flexShrink: 0 }}
            >
              {t("settings.members.add_member")}
            </Button>
          }
        >
          <HelpSearchField
            value={memberSearch}
            onChange={handleSearchChange}
            placeholder={t("users.search.placeholder")}
            helpLabel={t("users.search.help.label")}
            helpTitle={t("users.search.help.title")}
            helpItems={[
              t("users.search.help.first_name"),
              t("users.search.help.last_name"),
              t("users.search.help.email"),
            ]}
            width="320px"
          />
          <FilterBuilder
            fields={buildUserFilterFields(t)}
            value={criterion}
            onChange={handleCriterionChange}
            labels={buildUserFilterLabels(t)}
          />
        </ListToolbar>

        {!loadingMembers && loadFailed && !usersQuery.data ? (
          <LoadErrorState
            onRetry={() => usersQuery.refetch()}
            retrying={usersQuery.isFetching}
          />
        ) : (
          <ListPanel
            dimmed={usersQuery.isFetching && !loadingMembers}
            emptyState={
              !loadingMembers &&
              members.length === 0 && (
                <EmptyState
                  icon={SearchOutlined}
                  title={t("common.no_results")}
                  subtitle={t("settings.members.empty_subtitle")}
                  sx={{ flex: 1 }}
                />
              )
            }
          >
            <MembersTable
              members={members}
              loading={loadingMembers}
              sort={sort}
              onSort={toggleSort}
              currentUserId={user?.id}
              accessChanges={accessChanges}
            />
            {!loadingMembers && (
              <Pagination
                page={pagination.page}
                totalPages={totalPages}
                total={totalMembers}
                onChange={pagination.setPage}
                pageSize={pagination.pageSize}
                onPageSizeChange={pagination.setPageSize}
                countLabel={t(
                  pluralKey("settings.members.count", totalMembers),
                )}
              />
            )}
          </ListPanel>
        )}

        <MemberAccessConfirmModal
          change={accessChanges.pendingChange}
          saving={accessChanges.saving}
          onClose={accessChanges.cancelPendingChange}
          onConfirm={accessChanges.confirmPendingChange}
        />
      </PageContainer>
      <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} />
    </>
  );
};
