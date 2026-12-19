import type React from "react";
import { useId } from "react";
import Box from "@mui/material/Box";
import type { ButtonProps } from "@mui/material/Button";
import type { SxProps, Theme } from "@mui/material/styles";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";

interface FormModalProps {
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
  cancelDisabled?: boolean;
  color?: ButtonProps["color"];
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export const FormModal: React.FC<FormModalProps> = ({
  open,
  onClose,
  title,
  maxWidth,
  onSubmit,
  submitLabel,
  pendingLabel,
  pending,
  disabled,
  cancelLabel,
  onCancel = onClose,
  cancelDisabled,
  color,
  sx,
  children,
}) => {
  const formId = useId();

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      actions={
        <ModalActions
          onCancel={onCancel}
          cancelLabel={cancelLabel}
          cancelDisabled={cancelDisabled}
          confirmLabel={submitLabel}
          pendingLabel={pendingLabel}
          pending={pending}
          disabled={disabled}
          formId={formId}
          color={color}
        />
      }
    >
      <Box
        component="form"
        id={formId}
        onSubmit={onSubmit}
        noValidate
        sx={[
          { display: "flex", flexDirection: "column", gap: "14px" },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {children}
      </Box>
    </AppModal>
  );
};
