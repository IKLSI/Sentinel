import Box from "@mui/material/Box";
import type React from "react";
import {
  nameSx,
  rowSx,
  versionSx,
} from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateModal/constants";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/LibraryUpdateRow/types";
import { VersionChange } from "@/components/ui/common/VersionChange";

export const LibraryUpdateRow: React.FC<Props> = ({ update }) => (
  <Box sx={rowSx}>
    <Box component="span" sx={nameSx}>
      {update.name}
    </Box>
    <VersionChange
      current={update.currentVersion}
      target={update.targetVersion}
      targetColor="var(--text)"
      sx={versionSx}
    />
  </Box>
);
