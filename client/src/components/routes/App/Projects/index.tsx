import CloudDownloadOutlined from "@mui/icons-material/CloudDownloadOutlined";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { getRouteApi } from "@tanstack/react-router";
import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  groupProjectsBySection,
  SECTION_ORDER,
  type SectionKey,
} from "@/components/features/Projects/projectSections";
import { PageContainer } from "@/components/layout/PageContainer";
import { ProjectSettingsModal } from "@/components/routes/App/Projects/_components/ProjectSettingsModal";
import { ProjectsSection } from "@/components/routes/App/Projects/_components/ProjectsSection";
import { ProjectsSkeleton } from "@/components/routes/App/Projects/_components/ProjectsSkeleton";
import { SyncProjectModal } from "@/components/routes/App/Projects/_components/SyncProjectModal";
import {
  buildGradeFilterFields,
  buildGradeFilterLabels,
} from "@/components/routes/App/Projects/filters";
import {
  useDeleteProjectDialog,
  useProjectSearch,
  useProjectSections,
  useScanFeedback,
} from "@/components/routes/App/Projects/hooks";
import { ExportButton } from "@/components/ui/common/ExportButton";
import { ListEmptyState } from "@/components/ui/common/feedback/ListEmptyState";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import { ListToolbar } from "@/components/ui/common/ListToolbar";
import {
  LIST_TOOLBAR_BUTTON_SX,
  LIST_TOOLBAR_SECONDARY_BUTTON_SX,
} from "@/components/ui/common/ListToolbar/constants";
import { DeleteModal } from "@/components/ui/common/modal/DeleteModal";
import { FilterBuilder } from "@/components/ui/forms/FilterBuilder";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { HelpSearchField } from "@/components/ui/forms/HelpSearchField";
import { useExportProjectsExcelMutation } from "@/domains/projects/downloads";
import {
  useProjectsQuery,
  useScanProgressQuery,
} from "@/domains/projects/queries";
import type { ProjectSummary, ScanProgress } from "@/domains/projects/types";
import { SortDirection } from "@/enums";
import { PANEL_SX } from "@/helpers/cardSx";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useConsumeSearchFlag } from "@/hooks/useConsumeSearchFlag";
import { useSortState } from "@/hooks/useSortState";

const routeApi = getRouteApi("/_authenticated/projects/");

export const ProjectsPage: React.FC = () => {
  const { t } = useTranslation();
  const { openImport } = routeApi.useSearch();
  const {
    data: projects = [],
    isLoading: loading,
    isError: loadFailed,
    isFetching: refetching,
    refetch,
  } = useProjectsQuery();
  const exportProjectsMutation = useExportProjectsExcelMutation();
  const {
    scanningIds,
    startScan: handleScan,
    cancelScan: handleCancelScan,
  } = useScanFeedback(projects);
  const deleteDialog = useDeleteProjectDialog();
  const [editTarget, setEditTarget] = useState<ProjectSummary | null>(null);
  const [showSyncModal, setShowSyncModal] = useState(() => !!openImport);
  const [gradeCriterion, setGradeCriterion] = useState<FilterCriterion | null>(
    null,
  );

  const onExportError = useApiErrorSnackbar("projects.toast.export_error");

  useConsumeSearchFlag("openImport", openImport);

  const handleExport = () => {
    exportProjectsMutation.mutate(undefined, { onError: onExportError });
  };

  const { search, setSearch, searchError, filtered, matchesById } =
    useProjectSearch(projects);
  const { grouped, visibleSections, collapsedSections, toggleSection } =
    useProjectSections(filtered, loading);

  const [sort, toggleSort] = useSortState<string>({
    col: "critical",
    dir: SortDirection.Desc,
  });

  const { data: scanProgress } = useScanProgressQuery();
  const progressById = useMemo(
    () =>
      new Map<string, ScanProgress>(
        (scanProgress ?? []).map((progress) => [progress.projectId, progress]),
      ),
    [scanProgress],
  );

  const projectsByGrade = useMemo(
    () => groupProjectsBySection(projects),
    [projects],
  );
  const availableGrades = SECTION_ORDER.filter(
    (grade) => projectsByGrade[grade].length > 0,
  );
  const gradeCounts = Object.fromEntries(
    SECTION_ORDER.map((grade) => [grade, projectsByGrade[grade].length]),
  ) as Record<SectionKey, number>;
  const gradeFilterFields = buildGradeFilterFields(
    t,
    availableGrades,
    gradeCounts,
  );
  const gradeFilterLabels = buildGradeFilterLabels(t);
  const displayedSections = gradeCriterion
    ? visibleSections.filter((grade) => gradeCriterion.values.includes(grade))
    : visibleSections;

  const renderContent = () => {
    if (loading) return <ProjectsSkeleton />;
    if (loadFailed && projects.length === 0)
      return (
        <LoadErrorState onRetry={() => void refetch()} retrying={refetching} />
      );
    return (
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
          pr: "4px",
          pb: "2px",
        }}
      >
        {displayedSections.length === 0 ? (
          <Box
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              ...PANEL_SX,
            }}
          >
            <ListEmptyState
              filtered={projects.length > 0}
              emptyIcon={FolderOutlined}
              emptyTitle={t("projects.empty.title")}
              emptySubtitle={searchError ?? t("projects.empty.create_first")}
              filteredSubtitle={
                searchError ?? t("projects.empty.adjust_search")
              }
            />
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {displayedSections.map((grade) => (
              <ProjectsSection
                key={grade}
                grade={grade}
                items={grouped[grade]}
                collapsed={collapsedSections[grade]}
                onToggleCollapsed={() => toggleSection(grade)}
                scanningIds={scanningIds}
                matchesById={matchesById}
                progressById={progressById}
                onEdit={setEditTarget}
                onDelete={deleteDialog.setTarget}
                onScan={handleScan}
                onCancelScan={handleCancelScan}
                sort={sort}
                onToggleSort={toggleSort}
              />
            ))}
          </Box>
        )}
      </Box>
    );
  };

  return (
    <>
      <PageContainer
        sx={{ maxHeight: "100vh", boxSizing: "border-box", minHeight: 0 }}
      >
        <ListToolbar
          actions={
            <>
              <ExportButton
                onClick={handleExport}
                exporting={exportProjectsMutation.isPending}
                label={t("projects.export")}
                sx={LIST_TOOLBAR_SECONDARY_BUTTON_SX}
              />
              <Button
                variant="contained"
                size="small"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  flexShrink: 0,
                  ...LIST_TOOLBAR_BUTTON_SX,
                }}
                onClick={() => setShowSyncModal(true)}
              >
                <CloudDownloadOutlined sx={{ fontSize: 14 }} />
                {t("projects.import_repos")}
              </Button>
            </>
          }
        >
          <HelpSearchField
            value={search}
            onChange={setSearch}
            placeholder={t("projects.search.placeholder")}
            helpLabel={t("projects.search.help.label")}
            helpTitle={t("projects.search.help.title")}
            helpItems={[
              t("projects.search.help.project_name"),
              t("projects.search.help.dependency_name"),
            ]}
          />
          {projects.length > 0 && (
            <FilterBuilder
              fields={gradeFilterFields}
              value={gradeCriterion}
              onChange={setGradeCriterion}
              labels={gradeFilterLabels}
            />
          )}
        </ListToolbar>
        {renderContent()}
      </PageContainer>

      {showSyncModal && (
        <SyncProjectModal onClose={() => setShowSyncModal(false)} />
      )}

      {editTarget && (
        <ProjectSettingsModal
          key={editTarget.id}
          project={editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}

      <DeleteModal
        open={!!deleteDialog.target}
        onClose={deleteDialog.closeDialog}
        onConfirm={deleteDialog.confirm}
        loading={deleteDialog.deleting}
        title={t("projects.delete.title")}
        irreversible
      >
        {t("projects.delete.prefix")}
        <strong>{deleteDialog.target?.name}</strong>
        {t("projects.delete.suffix")}
      </DeleteModal>
    </>
  );
};
