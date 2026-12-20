import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import {
  subtitleWidthAt,
  titleWidthAt,
} from "@/components/ui/common/feedback/skeletonShapes";
import type { Props } from "@/components/ui/common/table/TableSkeletonRows/_components/TitleLines/types";

export const TitleLines: React.FC<Props> = ({ position }) => (
  <Box
    sx={{
      flex: 1,
      minWidth: 0,
      display: "flex",
      flexDirection: "column",
      gap: "6px",
    }}
  >
    <Skeleton variant="rounded" width={titleWidthAt(position)} height={13} />
    <Skeleton variant="rounded" width={subtitleWidthAt(position)} height={10} />
  </Box>
);
