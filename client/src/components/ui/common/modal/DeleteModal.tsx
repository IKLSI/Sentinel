import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import type { DeleteModalProps } from "@/components/ui/common/modal/types";

export const DeleteModal: React.FC<DeleteModalProps> = ({
  open,
  onClose,
  onConfirm,
  loading = false,
  title,
  children,
  confirmLabel,
  confirmingLabel,
  irreversible = false,
}) => {
  const { t } = useTranslation();
  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidth="xs"
      pending={loading}
      actions={
        <ModalActions
          onCancel={onClose}
          confirmLabel={confirmLabel ?? t("common.delete")}
          pendingLabel={confirmingLabel ?? t("common.deleting")}
          pending={loading}
          onConfirm={onConfirm}
          color="error"
        />
      }
    >
      <Box
        sx={{
          fontSize: "13px",
          color: "var(--text-secondary)",
          lineHeight: 1.65,
          "& strong": {
            fontWeight: 600,
            color: "var(--red)",
            background: "color-mix(in srgb, var(--red) 8%, transparent)",
            border: "1px solid color-mix(in srgb, var(--red) 20%, transparent)",
            borderRadius: "4px",
            padding: "1px 6px",
            fontSize: "12px",
            fontFamily: "var(--font-mono)",
          },
          "& b": {
            fontWeight: 700,
            color: "var(--text)",
          },
        }}
      >
        {children}
        {irreversible && (
          <>
            <br />
            {t("common.action_irreversible_before")}
            <b>{t("common.action_irreversible_word")}</b>
            {t("common.action_irreversible_after")}
          </>
        )}
      </Box>
    </AppModal>
  );
};
