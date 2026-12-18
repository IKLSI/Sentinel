import type React from "react";
import { useMemo } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import KeyboardArrowDownOutlined from "@mui/icons-material/KeyboardArrowDownOutlined";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import {
  OVERFLOWING_ATTRIBUTE,
  STICKY_ACTIONS_COLUMN_SX,
} from "@/components/ui/common/table/stickyActionsColumn";
import { useT } from "@/contexts/I18nContext";
import type {
  ProjectSearchMatch,
  ProjectSummary,
  ScanProgress,
} from "@/domains/projects/types";
import {
  GRADE_VISUAL,
  type SectionKey,
  UNTRACKED_SECTION,
  averageScore,
  sortProjects,
} from "@/features/projects/pages/ProjectsPage/helpers";
import { PROJECT_COLUMNS } from "@/features/projects/pages/ProjectsPage/constants";
import { ProjectRow } from "@/features/projects/pages/ProjectsPage/components/ProjectsSection/components/ProjectRow";
import { useHorizontalScrollSync } from "@/hooks/useHorizontalScrollSync";
import { SortDirection } from "@/enums";
import { PANEL_SX } from "@/helpers/cardSx";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", var(--font-ui), sans-serif';

const gradeTileSx = (tone: string) =>
  ({
    width: 38,
    height: 38,
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: "11px",
    color: tone,
    background: `color-mix(in srgb, ${tone} 12%, var(--s1))`,
    boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tone} 22%, transparent)`,
    fontFamily: DISPLAY_FONT,
    fontSize: "18px",
    fontWeight: 700,
    lineHeight: 1,
  }) as const;

const AVERAGE_SX = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  fontSize: "12px",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

const AVERAGE_TRACK_SX = {
  width: 90,
  height: 6,
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

const AVERAGE_VALUE_SX = {
  minWidth: "22px",
  textAlign: "right",
  fontFamily: DISPLAY_FONT,
  fontSize: "14px",
  fontWeight: 700,
  fontVariantNumeric: "tabular-nums",
} as const;

interface Props {
  grade: SectionKey;
  items: ProjectSummary[];
  collapsed: boolean;
  onToggleCollapsed: () => void;
  scanningIds: ReadonlySet<string>;
  matchesById?: Map<string, ProjectSearchMatch>;
  progressById: Map<string, ScanProgress>;
  onEdit: (project: ProjectSummary) => void;
  onDelete: (project: ProjectSummary) => void;
  onScan: (id: string) => void;
  onCancelScan: (id: string) => void;
  sort: { col: string; dir: SortDirection };
  onToggleSort: (col: string) => void;
}

export const ProjectsSection: React.FC<Props> = ({
  grade,
  items,
  collapsed,
  onToggleCollapsed,
  scanningIds,
  matchesById,
  progressById,
  onEdit,
  onDelete,
  onScan,
  onCancelScan,
  sort,
  onToggleSort,
}) => {
  const t = useT();
  const { bodyRef, overflowing } = useHorizontalScrollSync();
  const sortedItems = useMemo(() => sortProjects(items, sort), [items, sort]);
  const cfg = GRADE_VISUAL[grade];
  const isUntrackedSection = grade === UNTRACKED_SECTION;
  const average = Math.round(averageScore(items));

  return (
    <Box
      sx={{
        ...PANEL_SX,
        overflow: "hidden",
      }}
    >
      <ButtonBase
        type="button"
        aria-expanded={!collapsed}
        aria-label={
          collapsed
            ? t("projects.section.expand")
            : t("projects.section.collapse")
        }
        onClick={onToggleCollapsed}
        sx={{
          font: "inherit",
          textAlign: "inherit",
          width: "100%",
          boxSizing: "border-box",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          p: "13px 16px",
          background: "var(--s1)",
          borderBottom: "1px solid var(--border)",
          transition: "background 0.12s",
          "&:hover": { background: "var(--s2)" },
          "&:focus-visible": {
            outline: "2px solid var(--accent)",
            outlineOffset: "-2px",
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            minWidth: 0,
          }}
        >
          <Box sx={gradeTileSx(cfg.iconColor)}>
            {isUntrackedSection ? <cfg.Icon sx={{ fontSize: 19 }} /> : grade}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box
              sx={{
                fontSize: "15px",
                fontWeight: 650,
                color: "var(--text)",
                lineHeight: 1.2,
                letterSpacing: "-0.01em",
                fontFamily: DISPLAY_FONT,
              }}
            >
              {t(`projects.grade.${grade}.label`)}
            </Box>
            <Box
              sx={{
                fontSize: "11.5px",
                color: "var(--muted2)",
                mt: "3px",
                lineHeight: 1.2,
              }}
            >
              {t(`projects.grade.${grade}.subtitle`)}
            </Box>
          </Box>
        </Box>
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: "16px",
            color: "var(--muted2)",
          }}
        >
          {!isUntrackedSection && (
            <Box sx={AVERAGE_SX} title={t("projects.section.average")}>
              <Box sx={AVERAGE_TRACK_SX}>
                <Box
                  sx={{
                    width: `${average}%`,
                    height: "100%",
                    borderRadius: "inherit",
                    background: cfg.iconColor,
                  }}
                />
              </Box>
              <Box
                component="span"
                sx={{ ...AVERAGE_VALUE_SX, color: cfg.iconColor }}
              >
                {average}
              </Box>
            </Box>
          )}
          <KeyboardArrowDownOutlined
            sx={{
              fontSize: 20,
              transform: collapsed ? "rotate(0deg)" : "rotate(180deg)",
              transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1)",
              transformOrigin: "center",
              willChange: "transform",
            }}
          />
        </Box>
      </ButtonBase>
      {!collapsed && (
        <Box
          ref={bodyRef}
          {...{ [OVERFLOWING_ATTRIBUTE]: overflowing }}
          sx={{ overflowX: "auto", overflowY: "hidden" }}
        >
          <Table
            sx={{
              minWidth: "1000px",
              tableLayout: "fixed",
              ...STICKY_ACTIONS_COLUMN_SX,
            }}
          >
            <Box component="colgroup">
              {PROJECT_COLUMNS.map(({ id, width }) => (
                <Box key={id} component="col" sx={{ width }} />
              ))}
            </Box>
            <TableHead sx={COLUMN_HEAD_SX}>
              <TableRow>
                {PROJECT_COLUMNS.map(({ id, labelKey, align, sortable }) => (
                  <SortableTh
                    key={id}
                    align={align}
                    sortable={labelKey !== null && sortable !== false}
                    active={labelKey !== null && sort.col === id}
                    ascending={sort.dir === SortDirection.Asc}
                    onSort={() => onToggleSort(id)}
                  >
                    {labelKey && t(labelKey)}
                  </SortableTh>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedItems.map((project) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onScan={onScan}
                  onCancelScan={onCancelScan}
                  isScanning={
                    scanningIds.has(project.id) || progressById.has(project.id)
                  }
                  dependencyMatch={matchesById?.get(project.id)}
                  scanProgress={progressById.get(project.id)}
                />
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Box>
  );
};
