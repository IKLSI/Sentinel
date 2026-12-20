import Box from "@mui/material/Box";
import type React from "react";
import { SCORE_MIN } from "@/components/features/Dashboard/constants";
import {
  fillSx,
  TRACK_SX,
  thresholdSx,
} from "@/components/features/Dashboard/ProjectsSection/_components/ScoreBar/constants";
import type { Props } from "@/components/features/Dashboard/ProjectsSection/_components/ScoreBar/types";
import { gradeToneOf } from "@/constants/grades";

export const ScoreBar: React.FC<Props> = ({ project, gradeThresholds }) => (
  <Box sx={TRACK_SX}>
    <Box
      sx={fillSx(gradeToneOf(project.grade).color, project.score ?? SCORE_MIN)}
    />
    {gradeThresholds.map((minScore) => (
      <Box key={minScore} sx={thresholdSx(minScore)} />
    ))}
  </Box>
);
