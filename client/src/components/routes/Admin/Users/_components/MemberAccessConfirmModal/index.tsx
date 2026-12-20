import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/routes/Admin/Users/_components/MemberAccessConfirmModal/types";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import { ROLE_LABEL_KEYS } from "@/constants/roles";

export const MemberAccessConfirmModal: React.FC<Props> = ({
  change,
  saving,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const name = change
    ? `${change.member.firstName} ${change.member.lastName}`
    : "";

  return (
    <AppModal
      open={change !== null}
      onClose={onClose}
      title={
        change?.kind === "role"
          ? t("settings.members.role_confirm_title")
          : t("settings.members.suspend_confirm_title")
      }
      maxWidth="xs"
      pending={saving}
      actions={
        <ModalActions
          onCancel={onClose}
          confirmLabel={t("settings.members.confirm")}
          pendingLabel={t("settings.members.confirming")}
          pending={saving}
          onConfirm={onConfirm}
          color={change?.kind === "suspend" ? "error" : "primary"}
        />
      }
    >
      <Box
        sx={{
          fontSize: "13px",
          color: "var(--text-secondary)",
          lineHeight: 1.65,
        }}
      >
        {change?.kind === "role"
          ? t("settings.members.role_confirm_message", {
              name,
              role: t(ROLE_LABEL_KEYS[change.role]),
            })
          : t("settings.members.suspend_confirm_message", { name })}
      </Box>
    </AppModal>
  );
};
