import type { RecurringJobStatus } from "@/domains/jobs/types";

export interface Props {
  job: RecurringJobStatus;
  name: string;
  description?: string;
  onTrigger: () => void;
  triggering?: boolean;
}
