import type React from "react";
import { useTranslation } from "react-i18next";
import type { Props } from "@/components/features/Tickets/TicketPriorityPill/types";
import { TonePill } from "@/components/ui/common/TonePill";
import { PRIORITY_TONES } from "@/constants/severities";
import { PRIORITY_LABEL_KEYS } from "@/constants/tickets";

export const TicketPriorityPill: React.FC<Props> = ({ priority }) => {
  const { t } = useTranslation();

  return (
    <TonePill tone={PRIORITY_TONES[priority]} dot>
      {t(PRIORITY_LABEL_KEYS[priority])}
    </TonePill>
  );
};
