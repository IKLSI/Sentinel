import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useExportProjectsExcelMutation } from "@/domains/projects/downloads";
import {
  useProjectsQuery,
  useScanProgressQuery,
} from "@/domains/projects/queries";
import Box from "@mui/material/Box";
import FolderOutlined from "@mui/icons-material/FolderOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import Button from "@mui/material/Button";
import CloudDownloadOutlined from "@mui/icons-material/CloudDownloadOutlined";
import { DeleteModal } from "@/components/ui/common/modal/DeleteModal";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { ExportButton } from "@/components/ui/common/ExportButton";
import { PANEL_SX } from "@/helpers/cardSx";
import { PageContainer } from "@/components/layout/PageContainer";
import { useSortState } from "@/hooks/useSortState";
import { SortDirection } from "@/enums";
import { useToast } from "@/hooks/useToast";
import { useT } from "@/contexts/I18nContext";
import type { ProjectSummary, ScanProgress } from "@/domains/projects/types";
import { ProjectsSection } from "@/features/projects/pages/ProjectsPage/components/ProjectsSection";
import { ProjectsSkeleton } from "@/features/projects/pages/ProjectsPage/components/ProjectsSkeleton";
import { ProjectSettingsModal } from "@/features/projects/pages/ProjectsPage/components/ProjectSettingsModal";
import { SyncProjectModal } from "@/features/projects/pages/ProjectsPage/components/SyncProjectModal";
import { HelpSearchField } from "@/components/ui/forms/HelpSearchField";
import { GradeFilter } from "@/features/projects/pages/ProjectsPage/components/GradeFilter";
import {
  groupProjectsBySection,
  SECTION_ORDER,
  type SectionKey,
} from "@/features/projects/pages/ProjectsPage/helpers";
import { LoadErrorState } from "@/components/ui/common/feedback/LoadErrorState";
import {
  useDeleteProjectDialog,
  useProjectSearch,
  useProjectSections,
  useScanFeedback,
} from "@/features/projects/pages/ProjectsPage/hooks";

const routeApi = getRouteApi("/_authenticated/projects/");

const TOOLBAR_CONTROL_HEIGHT = "34px";

const TOOLBAR_SX = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
  p: "8px",
  mb: "12px",
  flexShrink: 0,
  background: "var(--s1)",
  border: "1px solid var(--border)",
  borderRadius: "14px",
} as const;

export const ProjectsPage: React.FC = () => {
  const { showToast } = useToast();
  const t = useT();
  const { openImport } = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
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
  const [gradeFilter, setGradeFilter] = useState<SectionKey | null>(null);

  useEffect(() => {
    if (openImport)
      navigate({
        search: (previous) => ({ ...previous, openImport: undefined }),
        replace: true,
      });
  }, [openImport, navigate]);

  const handleExport = () => {
    exportProjectsMutation.mutate(undefined, {
      onError: () => showToast(t("projects.toast.export_error"), "error"),
    });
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
  const displayedSections = gradeFilter
    ? visibleSections.filter((grade) => grade === gradeFilter)
    : visibleSections;

  const emptyContent =
    projects.length > 0
      ? ({
          icon: SearchOutlined,
          title: t("common.no_results"),
          subtitle: t("projects.empty.adjust_search"),
        } as const)
      : ({
          icon: FolderOutlined,
          title: t("projects.empty.title"),
          subtitle: t("projects.empty.create_first"),
        } as const);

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
            <EmptyState
              {...emptyContent}
              subtitle={searchError ?? emptyContent.subtitle}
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
        <Box sx={TOOLBAR_SX}>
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
            <GradeFilter
              grades={availableGrades}
              counts={gradeCounts}
              total={projects.length}
              value={gradeFilter}
              onChange={setGradeFilter}
            />
          )}
          <Box sx={{ flex: 1 }} />
          <ExportButton
            onClick={handleExport}
            exporting={exportProjectsMutation.isPending}
            label={t("projects.export")}
            sx={{ height: TOOLBAR_CONTROL_HEIGHT, px: "12px" }}
          />
          <Button
            variant="contained"
            size="small"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              flexShrink: 0,
              height: TOOLBAR_CONTROL_HEIGHT,
              px: "14px",
            }}
            onClick={() => setShowSyncModal(true)}
          >
            <CloudDownloadOutlined sx={{ fontSize: 14 }} />
            {t("projects.import_repos")}
          </Button>
        </Box>
        {renderContent()}
      </PageContainer>

      <SyncProjectModal
        open={showSyncModal}
        onClose={() => setShowSyncModal(false)}
      />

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
