import type React from "react";
import { TonePill } from "@/components/ui/common/TonePill";
import { PRIORITY_TONES } from "@/constants/severities";
import { PRIORITY_LABEL_KEYS } from "@/constants/tickets";
import { useT } from "@/contexts/I18nContext";
import type { TicketPriority } from "@/enums";

interface Props {
  priority: TicketPriority;
}

export const TicketPriorityPill: React.FC<Props> = ({ priority }) => {
  const t = useT();

  return (
    <TonePill tone={PRIORITY_TONES[priority]} dot>
      {t(PRIORITY_LABEL_KEYS[priority])}
    </TonePill>
  );
};
