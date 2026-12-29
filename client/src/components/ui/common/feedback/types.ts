import type { SvgIconComponent } from "@mui/icons-material";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";
import type { ScanProgress } from "@/domains/projects/types";

type EmptyStateSize = "compact" | "regular";

export type EmptyStateTone = "neutral" | "success" | "danger";

export interface EmptyStateProps {
  icon: SvgIconComponent;
  tone?: EmptyStateTone;
  title: string;
  subtitle?: string;
  size?: EmptyStateSize;
  action?: React.ReactNode;
  sx?: SxProps<Theme>;
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export interface State {
  hasError: boolean;
}

export interface ListEmptyStateProps {
  filtered: boolean;
  emptyIcon: SvgIconComponent;
  emptyTitle: string;
  emptySubtitle: string;
  filteredSubtitle: string;
}

export interface ListSkeletonProps {
  rows?: number;
  rowHeight?: number;
}

export interface LoadErrorStateProps {
  onRetry: () => void;
  retrying: boolean;
}

export interface LoadingRegionProps {
  label: string;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

export interface LoadingStatusProps {
  label: string;
}

interface NotFoundContent {
  title: string;
  subtitle: string;
  backTo: string;
  backLabel: string;
}

export interface QueryErrorStateProps {
  error: unknown;
  onRetry: () => void;
  retrying: boolean;
  notFound: NotFoundContent;
}

export interface ScanProgressBarProps {
  progress: ScanProgress;
  width?: string | number;
}
