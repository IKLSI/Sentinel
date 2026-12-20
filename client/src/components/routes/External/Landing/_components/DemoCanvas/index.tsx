import Box from "@mui/material/Box";
import { RouterProvider } from "@tanstack/react-router";
import type React from "react";
import {
  DEMO_CANVAS_HEIGHT,
  DEMO_CANVAS_WIDTH,
} from "@/components/features/Landing/Demo/constants";
import type { Props } from "@/components/routes/External/Landing/_components/DemoCanvas/types";

export const DemoCanvas: React.FC<Props> = ({ router, scale }) => (
  <Box
    style={{ transform: `scale(${scale})` }}
    sx={{
      width: `${DEMO_CANVAS_WIDTH}px`,
      height: `${DEMO_CANVAS_HEIGHT}px`,
      transformOrigin: "0 0",
      overflow: "hidden",
      background: "var(--bg)",
      color: "var(--text)",
      typography: "body1",
      fontFeatureSettings: '"cv02", "cv03", "cv04", "cv11"',
    }}
  >
    <RouterProvider router={router} />
  </Box>
);
