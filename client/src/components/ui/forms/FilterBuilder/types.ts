import type { SvgIconComponent } from "@mui/icons-material";
import type React from "react";
import type { ReactNode } from "react";

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface FilterFieldDefinition {
  key: string;
  label: string;
  icon?: SvgIconComponent;
  options: FilterOption[];
}

export interface FilterCriterion {
  field: string;
  values: string[];
}

export interface FilterBuilderLabels {
  empty: string;
  fieldPlaceholder: string;
  noField: string;
  noValue: string;
  title: string;
  valuePlaceholder: string;
  back: string;
  clearSelection: string;
  edit: (label: string) => string;
  remove: (label: string) => string;
}

export interface FieldStepProps {
  fields: FilterFieldDefinition[];
  selectedField: string | undefined;
  selectedCount: number;
  labels: FilterBuilderLabels;
  onSelect: (fieldKey: string) => void;
}

export interface FilterControlProps {
  field: FilterFieldDefinition | null;
  criterion: FilterCriterion | null;
  labels: FilterBuilderLabels;
  onEditField: () => void;
  onEditValues: () => void;
  onClear: () => void;
  open: boolean;
}

export interface FilterBuilderProps {
  fields: FilterFieldDefinition[];
  value: FilterCriterion | null;
  onChange: (criterion: FilterCriterion | null) => void;
  labels: FilterBuilderLabels;
}

export type PopoverState =
  { step: "closed" } | { step: "field" } | { step: "value"; field: string };

export interface OptionListProps {
  emptyLabel: string;
  isEmpty: boolean;
  multiSelectable?: boolean;
  children: ReactNode;
}

export interface OptionRowProps {
  label: string;
  leading?: ReactNode;
  active?: boolean;
  selected?: boolean;
  checkbox?: boolean;
  trailing?: ReactNode;
  onClick: () => void;
  onMouseEnter?: () => void;
}

export interface PopoverSearchProps {
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (event: React.KeyboardEvent) => void;
  divider?: boolean;
}

export interface ValueStepProps {
  field: FilterFieldDefinition;
  values: string[];
  labels: FilterBuilderLabels;
  onToggle: (value: string) => void;
  onClear: () => void;
  onBack?: () => void;
}
