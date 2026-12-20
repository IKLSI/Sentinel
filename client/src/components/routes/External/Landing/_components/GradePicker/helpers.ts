import { GRADE_OFFSETS } from "@/components/routes/External/Landing/_components/GradePicker/constants";

export const gradeOffset = (active: boolean, lowered: boolean) => {
  const offsets = active ? GRADE_OFFSETS.active : GRADE_OFFSETS.idle;
  return lowered ? offsets.lowered : offsets.raised;
};
