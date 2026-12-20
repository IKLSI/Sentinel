import type { LegalSection } from "@/components/features/Legal/types";

export interface Props {
  prefix: string;
  section: LegalSection;
  index: number;
  onCopyAnchor: (id: string) => void;
}
