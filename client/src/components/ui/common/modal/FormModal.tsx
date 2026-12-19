import type React from "react";
import { useId } from "react";
import Box from "@mui/material/Box";
import Button, { type ButtonProps } from "@mui/material/Button";
import type { SxProps, Theme } from "@mui/material/styles";
import { useT } from "@/contexts/I18nContext";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";

interface FormModalSuccess {
  content: React.ReactNode;
  secondaryActions?: React.ReactNode;
}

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
  color?: ButtonProps["color"];
  sx?: SxProps<Theme>;
  success?: FormModalSuccess;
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
  color,
  sx,
  success,
  children,
}) => {
  const t = useT();
  const formId = useId();

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth={maxWidth}
      pending={pending}
      actions={
        success ? (
          <>
            {success.secondaryActions}
            <Button variant="contained" size="small" onClick={onClose}>
              {t("common.close")}
            </Button>
          </>
        ) : (
          <ModalActions
            onCancel={onCancel}
            cancelLabel={cancelLabel}
            confirmLabel={submitLabel}
            pendingLabel={pendingLabel}
            pending={pending}
            disabled={disabled}
            formId={formId}
            color={color}
          />
        )
      }
    >
      {success ? (
        success.content
      ) : (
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
      )}
    </AppModal>
  );
};
