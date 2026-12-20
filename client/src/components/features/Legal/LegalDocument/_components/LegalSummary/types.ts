import type { LegalSection } from "@/components/features/Legal/types";

export interface Props {
  prefix: string;
  sections: LegalSection[];
  activeId: string;
}
