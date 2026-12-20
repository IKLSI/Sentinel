import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import type React from "react";
import {
  chipWidthAt,
  titleWidthAt,
} from "@/components/ui/common/feedback/skeletonShapes";
import type { Props } from "@/components/ui/common/table/TableSkeletonRows/_components/CellShape/types";
import { TitleLines } from "@/components/ui/common/table/TableSkeletonRows/_components/TitleLines";

export const CellShape: React.FC<Props> = ({ cell, position }) => {
  switch (cell) {
    case "title":
      return <TitleLines position={position} />;
    case "avatar":
      return (
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Skeleton
            variant="circular"
            width={28}
            height={28}
            sx={{ flexShrink: 0 }}
          />
          <TitleLines position={position} />
        </Box>
      );
    case "chip":
      return (
        <Skeleton
          variant="rounded"
          width={chipWidthAt(position)}
          height={20}
          sx={{ borderRadius: "999px" }}
        />
      );
    case "text":
      return (
        <Skeleton
          variant="rounded"
          width={titleWidthAt(position + 1)}
          height={12}
        />
      );
    case "count":
      return (
        <Skeleton
          variant="rounded"
          width={24}
          height={12}
          sx={{ mx: "auto" }}
        />
      );
    case "empty":
      return null;
  }
};
