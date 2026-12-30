import type { SvgIconComponent } from "@mui/icons-material";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";
import type { Remediation } from "@/domains/projects/types";

interface RemediationBannerLabels {
  start: string;
  retry: string;
  inProgress: string;
  opened: string;
}

export interface Props {
  title: string;
  hint: React.ReactNode;
  icon: SvgIconComponent;
  labels: RemediationBannerLabels;
  canStart: boolean;
  starting: boolean;
  remediation: Remediation | null;
  onStart: () => void;
  sx?: SxProps<Theme>;
}
