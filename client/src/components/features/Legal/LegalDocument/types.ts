import type { LegalSection } from "@/components/features/Legal/types";

export interface Props {
  documentId: string;
  prefix: string;
  sections: LegalSection[];
}
