import Box from "@mui/material/Box";
import type React from "react";
import { AppModal } from "@/components/ui/common/modal/AppModal";
import { ModalActions } from "@/components/ui/common/modal/ModalActions";
import { ROLE_LABEL_KEYS } from "@/constants/roles";
import { useT } from "@/contexts/I18nContext";
import type { User } from "@/domains/users/types";
import type { UserRole } from "@/enums";

export type PendingMemberChange =
  | { kind: "suspend"; member: User }
  | { kind: "role"; member: User; role: UserRole };

interface Props {
  change: PendingMemberChange | null;
  saving: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const MemberAccessConfirmModal: React.FC<Props> = ({
  change,
  saving,
  onClose,
  onConfirm,
}) => {
  const t = useT();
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
