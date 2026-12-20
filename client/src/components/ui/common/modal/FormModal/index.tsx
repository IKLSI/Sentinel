import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import type { FormModalProps } from "@/components/ui/common/modal/types";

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
  const { t } = useTranslation();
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
