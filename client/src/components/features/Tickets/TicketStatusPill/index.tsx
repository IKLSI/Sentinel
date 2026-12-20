import type React from "react";
import type { Props } from "@/components/features/Tickets/TicketStatusPill/types";
import { TonePill } from "@/components/ui/common/TonePill";
import { STATUS_TONES, statusLabel } from "@/constants/tickets";
import { useT } from "@/contexts/I18nContext";

export const TicketStatusPill: React.FC<Props> = ({ status }) => {
  const t = useT();

  return (
    <TonePill tone={STATUS_TONES[status]}>{statusLabel(t, status)}</TonePill>
  );
};
