import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import type React from "react";
import type { ModalActionsProps } from "@/components/ui/common/modal/types";
import { useT } from "@/contexts/I18nContext";

export const ModalActions: React.FC<ModalActionsProps> = ({
  onCancel,
  cancelLabel,
  confirmLabel,
  pendingLabel,
  pending,
  cancelDisabled = pending,
  disabled = false,
  formId,
  onConfirm,
  color,
}) => {
  const t = useT();
  const pendingContent = pendingLabel ?? (
    <CircularProgress size={14} sx={{ color: "var(--s1)" }} />
  );

  return (
    <>
      <Button
        variant="contained"
        size="small"
        color="inherit"
        onClick={onCancel}
        disabled={cancelDisabled}
      >
        {cancelLabel ?? t("common.cancel")}
      </Button>
      <Button
        variant="contained"
        size="small"
        color={color}
        type={formId ? "submit" : "button"}
        form={formId}
        onClick={onConfirm}
        disabled={pending || disabled}
      >
        {pending ? pendingContent : confirmLabel}
      </Button>
    </>
  );
};
