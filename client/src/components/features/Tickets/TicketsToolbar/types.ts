import type React from "react";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import type { ProjectOption } from "@/domains/projects/types";
import type { UserOption } from "@/domains/users/types";

export interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  criterion: FilterCriterion | null;
  onCriterionChange: (criterion: FilterCriterion | null) => void;
  users: UserOption[];
  projects: ProjectOption[];
  actions?: React.ReactNode;
}
