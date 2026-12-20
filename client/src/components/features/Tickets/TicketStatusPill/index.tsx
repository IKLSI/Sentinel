import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/features/Tickets/TicketStatusPill/types";
import { TonePill } from "@/components/ui/common/TonePill";
import { STATUS_TONES, statusLabel } from "@/constants/tickets";

export const TicketStatusPill: React.FC<Props> = ({ status }) => {
  const { t } = useTranslation();

  return (
    <TonePill tone={STATUS_TONES[status]}>{statusLabel(t, status)}</TonePill>
  );
};
