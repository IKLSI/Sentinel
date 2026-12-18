import type React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ReplayOutlined from "@mui/icons-material/ReplayOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import EventRepeatOutlined from "@mui/icons-material/EventRepeatOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import { GradeRing } from "@/components/ui/common/GradeRing";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { LABEL_KEYS } from "@/components/ui/forms/ScanFrequencyPicker";
import { useI18n } from "@/contexts/I18nContext";
import type { ProjectHeader } from "@/domains/projects/types";
import { SCAN_FAILED_ERROR_CODE } from "@/domains/projects/constants";
import { HeaderStats } from "@/features/projects/pages/ProjectDetailPage/components/ProjectHeaderCard/components/HeaderStats";
import {
  GRADE_VISUAL,
  UNTRACKED_SECTION,
  getGrade,
} from "@/features/projects/pages/ProjectsPage/helpers";
import { GRADE_NOT_AVAILABLE, isCovered } from "@/formatters/coverage";
import { formatShortDay, formatTime } from "@/formatters/date";
import { ScanFrequency } from "@/enums";
import { PANEL_SX } from "@/helpers/cardSx";

interface Props {
  project: ProjectHeader;
  eolRuntimes: number;
  action?: React.ReactNode;
  onRescan?: () => void;
  rescanning?: boolean;
}

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", var(--font-ui), sans-serif';

const SCAN_DAY_SX = { color: "var(--text)", fontWeight: 600 } as const;

const SCAN_ERROR_SX = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  px: "24px",
  py: "8px",
  fontSize: "12.5px",
  borderTop: "1px solid color-mix(in srgb, var(--red) 16%, var(--border))",
  background: "color-mix(in srgb, var(--red) 5%, var(--s1))",
} as const;

const FAILURE_CAUSE_TRIGGER_SX = {
  display: "inline-flex",
  color: "var(--red)",
  opacity: 0.7,
  cursor: "help",
  transition: "opacity 0.12s",
  "&:hover, &:focus-visible": { opacity: 1 },
} as const;

const META_ICON_SX = { fontSize: 14, color: "var(--muted)" } as const;

const META_TEXT_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  fontSize: "12px",
  color: "var(--muted2)",
} as const;

export const ProjectHeaderCard: React.FC<Props> = ({
  project,
  eolRuntimes,
  action,
  onRescan,
  rescanning,
}) => {
  const { t, culture } = useI18n();
  const covered = isCovered(project);
  const grade = covered ? getGrade(project.healthGrade) : UNTRACKED_SECTION;
  const score = covered ? project.healthScore : null;
  const tone = GRADE_VISUAL[grade].iconColor;

  const freqLabel = (frequency: string) =>
    t(
      LABEL_KEYS[frequency as ScanFrequency] ??
        LABEL_KEYS[ScanFrequency.Manual],
    );

  const renderScanError = () => {
    if (!project.lastScanError) return null;
    const failureCause =
      project.lastScanError === SCAN_FAILED_ERROR_CODE
        ? project.lastScanErrorDetail
        : null;

    return (
      <Box role="alert" sx={SCAN_ERROR_SX}>
        <ErrorOutlineOutlined sx={{ fontSize: 16, color: "var(--red)" }} />
        <Box component="span" sx={{ fontWeight: 600, color: "var(--red)" }}>
          {t(project.lastScanError, {
            detail: project.lastScanErrorDetail ?? "",
          })}
        </Box>
        {failureCause && (
          <AppTooltip title={t(failureCause)}>
            <Box
              component="span"
              tabIndex={0}
              aria-label={t("tech_health.scan_failure_cause")}
              sx={FAILURE_CAUSE_TRIGGER_SX}
            >
              <InfoOutlined sx={{ fontSize: 15 }} />
            </Box>
          </AppTooltip>
        )}
      </Box>
    );
  };

  return (
    <Box
      sx={{
        flexShrink: 0,
        ...PANEL_SX,
        mb: "16px",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          p: "18px 22px",
        }}
      >
        <GradeRing
          size={48}
          value={project.healthScore ?? 0}
          color={tone}
          labelSx={{
            fontVariantNumeric: "tabular-nums",
            fontSize: covered ? "18px" : "11px",
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          {covered ? grade : GRADE_NOT_AVAILABLE}
          {score != null && (
            <Box
              component="span"
              aria-label={t("tech_health.score_value", { score })}
              sx={{
                mt: "2px",
                fontSize: "9px",
                fontWeight: 600,
                color: "var(--muted)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {score}
            </Box>
          )}
        </GradeRing>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Box
              sx={{
                fontFamily: DISPLAY_FONT,
                fontSize: "22px",
                fontWeight: 650,
                color: "var(--text)",
                letterSpacing: "-0.02em",
                lineHeight: 1.15,
              }}
            >
              {project.name}
            </Box>
            {project.repositoryUrl && (
              <Box
                component="a"
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={project.repositoryUrl}
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 26,
                  height: 26,
                  borderRadius: "8px",
                  color: "var(--muted)",
                  textDecoration: "none",
                  transition: "color 0.12s",
                  "&:hover": { color: "var(--accent)" },
                }}
              >
                <OpenInNewOutlined sx={{ fontSize: 16 }} />
              </Box>
            )}
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              mt: "6px",
            }}
          >
            {project.scanFrequency && (
              <Box component="span" sx={META_TEXT_SX}>
                <EventRepeatOutlined sx={META_ICON_SX} />
                {freqLabel(project.scanFrequency)}
              </Box>
            )}
            {project.scanFrequency && project.lastScanAt && (
              <Box component="span" sx={{ color: "var(--muted)" }}>
                ·
              </Box>
            )}
            {project.lastScanAt && (
              <Box component="span" sx={META_TEXT_SX}>
                <HistoryOutlined sx={META_ICON_SX} />
                {t("tech_health.last_scan_at")}
                <Box component="span" sx={SCAN_DAY_SX}>
                  {formatShortDay(project.lastScanAt, culture)}
                </Box>
                <Box component="span" sx={{ color: "var(--muted)" }}>
                  {formatTime(project.lastScanAt, culture)}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
        {(onRescan || action) && (
          <Box
            sx={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {onRescan && (
              <Button
                variant="contained"
                size="small"
                startIcon={<ReplayOutlined sx={{ fontSize: 14 }} />}
                onClick={onRescan}
                disabled={rescanning}
              >
                {t("tech_health.actions.rescan")}
              </Button>
            )}
            {action}
          </Box>
        )}
      </Box>
      {renderScanError()}
      <HeaderStats project={project} eolRuntimes={eolRuntimes} />
    </Box>
  );
};
