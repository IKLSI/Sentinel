import type { SxProps, Theme } from "@mui/material/styles";
import type { TooltipProps } from "@mui/material/Tooltip";
import type React from "react";

export interface CommentAttachment {
  fileName: string;
  url: string;
  isImage: boolean;
}

export interface AttachmentChipProps {
  attachment: CommentAttachment;
  onClick?: () => void;
  onRemove?: () => void;
}

export interface CardProps {
  title: string;
  action?: React.ReactNode;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export interface CardHeaderProps {
  label: string;
  action?: React.ReactNode;
}

export interface ExportButtonProps {
  onClick: () => void;
  exporting: boolean;
  label: string;
  showIcon?: boolean;
  sx?: SxProps<Theme>;
}

export interface GradeRingProps {
  size: number;
  value: number | null;
  color: string;
  thickness?: number;
  trackColor?: string;
  showTrack?: boolean;
  roundedCap?: boolean;
  decorative?: boolean;
  labelSx?: SxProps<Theme>;
  children: React.ReactNode;
}

export interface InfoTooltipProps {
  title: React.ReactNode;
  items?: string[];
  placement?: TooltipProps["placement"];
  children: TooltipProps["children"];
}

export interface ListPanelProps {
  children: React.ReactNode;
  emptyState?: React.ReactNode;
  dimmed?: boolean;
}

export interface ListToolbarProps {
  children: React.ReactNode;
  actions?: React.ReactNode;
}

interface SegmentedFilterOption<TKey extends string> {
  key: TKey;
  label: string;
  count: number;
  tone?: string;
}

export interface SegmentedFilterProps<TKey extends string> {
  label: string;
  options: SegmentedFilterOption<TKey>[];
  value: TKey;
  onChange: (key: TKey) => void;
  size?: "medium" | "small";
}

export type StatusVariant =
  "red" | "orange" | "yellow" | "green" | "blue" | "gray" | "slate";

export interface StatusChipProps {
  variant?: StatusVariant;
  children: React.ReactNode;
}

export interface TabBarItem {
  icon: React.ReactNode;
  label: string;
  count?: number;
  countTone?: "neutral" | "danger";
}

export interface TabBarProps {
  tabs: TabBarItem[];
  active: number;
  onChange: (i: number) => void;
}

export interface TonePillProps {
  tone: string;
  dot?: boolean;
  children: React.ReactNode;
}

export interface TruncatedTextProps {
  text: string;
  mono?: boolean;
  strong?: boolean;
  fontSize?: string;
}

export interface VersionChangeProps {
  current: React.ReactNode;
  target?: React.ReactNode;
  targetColor: string;
  targetBold?: boolean;
  currentColor?: string;
  arrowColor?: string;
  sx?: SxProps<Theme>;
}
