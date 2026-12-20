import TrendingDownRounded from "@mui/icons-material/TrendingDownRounded";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { SCORE_DELTA_NEUTRAL } from "@/components/features/Dashboard/constants";
import {
  FALL_TONE,
  RISE_TONE,
  signalSx,
} from "@/components/features/Dashboard/ProjectsSection/_components/ScoreSignal/constants";
import { hasChange } from "@/components/features/Dashboard/ProjectsSection/_components/ScoreSignal/helpers";
import type { Props } from "@/components/features/Dashboard/ProjectsSection/_components/ScoreSignal/types";

export const ScoreSignal: React.FC<Props> = ({ project }) => {
  const { t } = useTranslation();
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
