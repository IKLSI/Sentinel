import FolderOutlined from "@mui/icons-material/FolderOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import { CardLink } from "@/components/features/Dashboard/CardLink";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import { ScoreBar } from "@/components/features/Dashboard/ProjectsSection/_components/ScoreBar";
import { ScoreSignal } from "@/components/features/Dashboard/ProjectsSection/_components/ScoreSignal";
import {
  gradeTileSx,
  LIST_SX,
  NAME_SX,
  ROW_SX,
  SCORE_COLUMN_SX,
  SCORE_SX,
} from "@/components/features/Dashboard/ProjectsSection/constants";
import type { Props } from "@/components/features/Dashboard/ProjectsSection/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { NO_VALUE } from "@/constants/display";
import { gradeToneOf } from "@/constants/grades";
import type { ProjectHealth } from "@/domains/dashboard/types";

export const ProjectsSection: React.FC<Props> = ({
  projects,
  gradeThresholds,
}) => {
  const { t } = useTranslation();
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
          sx={{ flex: 1 }}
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
