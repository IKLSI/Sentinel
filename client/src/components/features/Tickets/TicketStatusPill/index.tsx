import type React from "react";
import { TonePill } from "@/components/ui/common/TonePill";
import { STATUS_TONES, statusLabel } from "@/constants/tickets";
import { useT } from "@/contexts/I18nContext";
import type { TicketStatus } from "@/enums";

interface Props {
  status: TicketStatus;
}

export const TicketStatusPill: React.FC<Props> = ({ status }) => {
  const t = useT();

  return (
    <TonePill tone={STATUS_TONES[status]}>{statusLabel(t, status)}</TonePill>
  );
};
