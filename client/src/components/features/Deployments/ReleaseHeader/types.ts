import type {
  ReleaseComparison,
  ReleaseRefs,
} from "@/domains/deployments/types";

export interface Props {
  refs: ReleaseRefs | undefined;
  base: string | undefined;
  head: string | undefined;
  comparison: ReleaseComparison | undefined;
  onCompare: (base: string, head: string) => void;
}
