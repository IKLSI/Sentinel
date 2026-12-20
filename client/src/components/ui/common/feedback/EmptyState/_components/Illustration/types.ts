import type { SvgIconComponent } from "@mui/icons-material";
import type { EmptyStateTone } from "@/components/ui/common/feedback/types";

export interface Props {
  icon: SvgIconComponent;
  tone: EmptyStateTone;
  width: number;
}
