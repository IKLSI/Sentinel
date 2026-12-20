import type { ButtonProps } from "@mui/material/Button";
import type { SxProps, Theme } from "@mui/material/styles";
import type React from "react";
import type { AppModal } from "@/components/ui/common/modal/AppModal";

export interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg";
  pending?: boolean;
  flushContent?: boolean;
  paperSx?: SxProps<Theme>;
}

export interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel?: string;
  confirmingLabel?: string;
  irreversible?: boolean;
}

interface FormModalSuccess {
  content: React.ReactNode;
  secondaryActions?: React.ReactNode;
}

export interface FormModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidth?: React.ComponentProps<typeof AppModal>["maxWidth"];
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  submitLabel: string;
  pendingLabel?: string;
  pending: boolean;
  disabled?: boolean;
  cancelLabel?: string;
  onCancel?: () => void;
  color?: ButtonProps["color"];
  sx?: SxProps<Theme>;
  success?: FormModalSuccess;
  children: React.ReactNode;
}

export interface ModalActionsProps {
  onCancel: () => void;
  cancelLabel?: string;
  cancelDisabled?: boolean;
  confirmLabel: string;
  pendingLabel?: string;
  pending: boolean;
  disabled?: boolean;
  formId?: string;
  onConfirm?: () => void;
  color?: ButtonProps["color"];
}
