import type { SxProps, Theme } from "@mui/material/styles";

type Tone = "auth" | "app";

export interface Props {
  tone: Tone;
  sx?: SxProps<Theme>;
}
