import type React from "react";
import type { ProjectHeader } from "@/domains/projects/types";

export interface Props {
  project: ProjectHeader;
  eolRuntimes: number;
  action?: React.ReactNode;
  onRescan?: () => void;
  rescanning?: boolean;
}
