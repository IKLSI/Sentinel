import FolderOutlined from "@mui/icons-material/FolderOutlined";
import TrendingDownRounded from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { NO_VALUE, TEXT_ELLIPSIS_SX } from "@/constants/display";
import { gradeToneOf } from "@/constants/grades";
import { useI18n } from "@/contexts/I18nContext";
import type { ProjectHealth } from "@/domains/dashboard/types";
import { CardLink } from "@/features/dashboard/pages/DashboardPage/components/CardLink";
import { DashboardCard } from "@/features/dashboard/pages/DashboardPage/components/DashboardCard";
import {
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
  dashboardTileSx,
  SCORE_DELTA_NEUTRAL,
  SCORE_MIN,
} from "@/features/dashboard/pages/DashboardPage/constants";

interface Props {
  projects: ProjectHealth[];
  gradeThresholds: number[];
}

const RISE_TONE = "var(--green)";

const FALL_TONE = "var(--red)";

const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  minHeight: 46,
  py: "4px",
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) 52px`,
  alignItems: "center",
  columnGap: "12px",
} as const;

const gradeTileSx = (tone: string) =>
  ({
    ...dashboardTileSx(tone),
    fontFamily: "var(--font-display)",
    fontSize: "15px",
    fontWeight: 800,
  }) as const;

const NAME_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: "17px",
  letterSpacing: "-0.01em",
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

const TRACK_SX = {
  position: "relative",
  mt: "9px",
  height: "6px",
  borderRadius: "999px",
  background: "var(--s3)",
  overflow: "hidden",
} as const;

const segmentSx = (from: number, to: number) =>
  ({
    position: "absolute",
    top: 0,
    bottom: 0,
    left: `${from}%`,
    width: `${to - from}%`,
  }) as const;

const fillSx = (tone: string, score: number) =>
  ({
    ...segmentSx(SCORE_MIN, score),
    borderRadius: "999px",
    background: tone,
  }) as const;

const thresholdSx = (minScore: number) =>
  ({
    ...segmentSx(minScore, minScore),
    width: "2px",
    background: "var(--s1)",
  }) as const;

const SCORE_COLUMN_SX = {
  height: "32px",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  fontVariantNumeric: "tabular-nums",
} as const;

const SCORE_SX = {
  fontFamily: "var(--font-display)",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: "17px",
  letterSpacing: "-0.01em",
  color: "var(--text)",
} as const;

const signalSx = (tone: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "1px",
    height: "13px",
    mt: "2px",
    fontSize: "10.5px",
    fontWeight: 650,
    whiteSpace: "nowrap",
    color: tone,
  }) as const;

const hasChange = (delta: number | null | undefined): delta is number =>
  delta !== null && delta !== undefined && delta !== SCORE_DELTA_NEUTRAL;

const ScoreBar: React.FC<{
  project: ProjectHealth;
  gradeThresholds: number[];
}> = ({ project, gradeThresholds }) => (
  <Box sx={TRACK_SX}>
    <Box
      sx={fillSx(gradeToneOf(project.grade).color, project.score ?? SCORE_MIN)}
    />
    {gradeThresholds.map((minScore) => (
      <Box key={minScore} sx={thresholdSx(minScore)} />
    ))}
  </Box>
);

const ScoreSignal: React.FC<{ project: ProjectHealth }> = ({ project }) => {
  const { t } = useI18n();
  const delta = project.scoreDelta;

  if (project.hasScanError)
    return (
      <Box component="span" sx={signalSx("var(--yellow)")}>
        {t("dashboard.projects.scan_error")}
      </Box>
    );

  if (!hasChange(delta)) return null;

  const rising = delta > SCORE_DELTA_NEUTRAL;
  const TrendIcon = rising ? TrendingUpRounded : TrendingDownRounded;
  return (
    <Box component="span" sx={signalSx(rising ? RISE_TONE : FALL_TONE)}>
      <TrendIcon sx={{ fontSize: 12 }} />
      {rising ? "+" : "−"}
      {Math.abs(delta)}
    </Box>
  );
};

export const ProjectsSection: React.FC<Props> = ({
  projects,
  gradeThresholds,
}) => {
  const { t } = useI18n();
  const navigate = useNavigate();

  const openTarget = (project: ProjectHealth) => {
    const { nextAction } = project;
    if (nextAction?.kind === "AssignTicket" && nextAction.ticketId) {
      navigate({ to: "/tickets/$id", params: { id: nextAction.ticketId } });
      return;
    }
    navigate({ to: "/projects/$id", params: { id: project.id } });
  };

  return (
    <DashboardCard
      title={t("dashboard.projects.title")}
      action={
        <CardLink
          label={t("dashboard.tickets.see_all")}
          onClick={() => navigate({ to: "/projects" })}
        />
      }
    >
      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOutlined}
          size="compact"
          title={t("dashboard.projects.empty_title")}
          subtitle={t("dashboard.projects.empty_subtitle")}
        />
      ) : (
        <Box sx={LIST_SX}>
          {projects.map((project) => (
            <ButtonBase
              key={project.id}
              onClick={() => openTarget(project)}
              sx={ROW_SX}
            >
              <Box sx={gradeTileSx(gradeToneOf(project.grade).color)}>
                {project.grade ?? NO_VALUE}
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Box sx={NAME_SX}>{project.name}</Box>
                <ScoreBar project={project} gradeThresholds={gradeThresholds} />
              </Box>
              <Box sx={SCORE_COLUMN_SX}>
                <Box sx={SCORE_SX}>{project.score ?? NO_VALUE}</Box>
                <ScoreSignal project={project} />
              </Box>
            </ButtonBase>
          ))}
        </Box>
      )}
    </DashboardCard>
  );
};
