import Slide from "@mui/material/Slide";
import type { Props } from "@/components/layout/SnackbarViewport/_components/SlideFromRight/types";

export const SlideFromRight = (props: Props) => (
  <Slide {...props} direction="left" />
);
