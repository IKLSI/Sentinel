import { STATE_VISUALS } from "@/components/routes/Admin/Settings/_components/JobCard/constants";
import { capitalize } from "@/components/routes/Admin/Settings/_components/JobCard/formatters";
import type { JobState } from "@/enums";

export const stateVisual = (state: string | null | undefined) =>
  state ? STATE_VISUALS[capitalize(state) as JobState] : undefined;
