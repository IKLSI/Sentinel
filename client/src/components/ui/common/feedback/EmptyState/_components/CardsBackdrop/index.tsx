import Box from "@mui/material/Box";
import type React from "react";
import { line } from "@/components/ui/common/feedback/EmptyState/_components/CardsBackdrop/helpers";
import {
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from "@/components/ui/common/feedback/EmptyState/constants";

export const CardsBackdrop: React.FC = () => (
  <Box
    component="svg"
    viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
    sx={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
  >
    <rect
      x={46}
      y={14}
      width={68}
      height={44}
      rx={9}
      fill="var(--s2)"
      stroke="var(--border)"
      strokeWidth={1.25}
    />
    <rect x={58} y={28} width={30} height={4} rx={2} fill={line(7)} />
    <rect
      x={30}
      y={32}
      width={100}
      height={62}
      rx={11}
      fill="var(--s1)"
      stroke="var(--border2)"
      strokeWidth={1.25}
    />
    <rect x={74} y={51} width={42} height={5} rx={2.5} fill={line(12)} />
    <rect x={74} y={61} width={26} height={5} rx={2.5} fill={line(7)} />
    <rect x={42} y={80} width={76} height={4} rx={2} fill={line(7)} />
  </Box>
);
