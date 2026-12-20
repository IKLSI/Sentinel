import type { ReleaseRefs } from "@/domains/deployments/types";

export interface Props {
  refs: ReleaseRefs | undefined;
  base: string | undefined;
  head: string | undefined;
  onCompare: (base: string, head: string) => void;
}
