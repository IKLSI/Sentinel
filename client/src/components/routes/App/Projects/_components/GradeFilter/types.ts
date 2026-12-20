import type { SectionKey } from "@/components/features/Projects/projectSections";

export interface Props {
  grades: SectionKey[];
  counts: Record<SectionKey, number>;
  total: number;
  value: SectionKey | null;
  onChange: (grade: SectionKey | null) => void;
}
