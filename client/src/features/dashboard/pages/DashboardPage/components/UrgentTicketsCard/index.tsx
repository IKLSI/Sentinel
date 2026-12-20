import PersonOffOutlined from "@mui/icons-material/PersonOffOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useState } from "react";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { SegmentedFilter } from "@/components/ui/common/SegmentedFilter";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { TYPE_LABEL_KEYS } from "@/constants/tickets";
import { useI18n } from "@/contexts/I18nContext";
import type { UrgentTicket } from "@/domains/dashboard/types";
import { TicketPriority } from "@/enums";
import { DashboardCard } from "@/features/dashboard/pages/DashboardPage/components/DashboardCard";
import { TicketPriorityIcon } from "@/features/dashboard/pages/DashboardPage/components/UrgentTicketsCard/components/TicketPriorityIcon";
import {
  DASHBOARD_CODE_CHIP_SX,
  DASHBOARD_ITEM_META_SX,
  DASHBOARD_ITEM_TITLE_SX,
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
} from "@/features/dashboard/pages/DashboardPage/constants";
import { initialsFromName } from "@/formatters/initials";
import { useAuth } from "@/hooks/useAuth";

interface Props {
  tickets: UrgentTicket[];
}

type TicketTab = "urgent" | "unassigned" | "mine";

const TABS: TicketTab[] = ["urgent", "unassigned", "mine"];

const TAB_LABEL_KEYS: Record<TicketTab, string> = {
  urgent: "dashboard.tickets.tab_urgent",
  unassigned: "dashboard.tickets.tab_unassigned",
  mine: "dashboard.tickets.tab_mine",
};

const TAB_TONES: Record<TicketTab, string> = {
  urgent: "var(--red)",
  unassigned: "var(--orange)",
  mine: "var(--accent)",
};

const URGENT_PRIORITIES = new Set<UrgentTicket["priority"]>([
  TicketPriority.Critical,
  TicketPriority.High,
]);

const filterTickets = (
  tickets: UrgentTicket[],
  tab: TicketTab,
  userId: string | undefined,
) => {
  switch (tab) {
    case "urgent":
      return tickets.filter((ticket) => URGENT_PRIORITIES.has(ticket.priority));
    case "unassigned":
      return tickets.filter((ticket) => !ticket.assignedToId);
    case "mine":
      return tickets.filter(
        (ticket) => userId !== undefined && ticket.assignedToId === userId,
      );
  }
};

const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
} as const;

const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) auto`,
  alignItems: "center",
  columnGap: "12px",
} as const;

const TITLE_SX = {
  ...DASHBOARD_ITEM_TITLE_SX,
  ...TEXT_ELLIPSIS_SX,
} as const;

const AVATAR_SX = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
} as const;

const ASSIGNEE_SX = {
  ...AVATAR_SX,
  background: "var(--accent-subtle)",
  color: "var(--accent)",
  fontWeight: 700,
  fontSize: "10.5px",
} as const;

const UNASSIGNED_SX = {
  ...AVATAR_SX,
  border: "1.5px dashed var(--border2)",
  color: "var(--muted2)",
} as const;

export const UrgentTicketsCard: React.FC<Props> = ({ tickets }) => {
  const { t } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<TicketTab>(
    () =>
      TABS.find((item) => filterTickets(tickets, item, user?.id).length > 0) ??
      "urgent",
  );

  const visibleTickets = filterTickets(tickets, tab, user?.id);

  return (
    <DashboardCard
      title={t("dashboard.tickets.title")}
      action={
        <SegmentedFilter
          size="small"
          label={t("dashboard.tickets.filter_label")}
          value={tab}
          onChange={setTab}
          options={TABS.map((item) => ({
            key: item,
            label: t(TAB_LABEL_KEYS[item]),
            count: filterTickets(tickets, item, user?.id).length,
            tone: TAB_TONES[item],
          }))}
        />
      }
    >
      {visibleTickets.length === 0 ? (
        <EmptyState
          icon={TaskAltOutlined}
          tone="success"
          size="compact"
          title={t("dashboard.tickets.empty_title")}
          subtitle={t("dashboard.tickets.empty_subtitle")}
          sx={{ flex: 1 }}
        />
      ) : (
        <Box sx={LIST_SX}>
          {visibleTickets.map((ticket) => (
            <ButtonBase
              key={ticket.id}
              onClick={() =>
                navigate({ to: "/tickets/$id", params: { id: ticket.id } })
              }
              sx={ROW_SX}
            >
              <TicketPriorityIcon priority={ticket.priority} />
              <Box sx={{ minWidth: 0 }}>
                <Box sx={TITLE_SX} title={ticket.title}>
                  {ticket.title}
                </Box>
                <Box sx={DASHBOARD_ITEM_META_SX}>
                  <Box component="span" sx={DASHBOARD_CODE_CHIP_SX}>
                    {ticket.reference}
                  </Box>
                  <Box component="span" sx={TEXT_ELLIPSIS_SX}>
                    {[ticket.projectName, t(TYPE_LABEL_KEYS[ticket.type])]
                      .filter(Boolean)
                      .join(" · ")}
                  </Box>
                </Box>
              </Box>
              <AppTooltip
                title={
                  ticket.assignedToName ?? t("dashboard.tickets.unassigned")
                }
              >
                {ticket.assignedToName ? (
                  <Box sx={ASSIGNEE_SX}>
                    {initialsFromName(ticket.assignedToName)}
                  </Box>
                ) : (
                  <Box sx={UNASSIGNED_SX}>
                    <PersonOffOutlined sx={{ fontSize: 13 }} />
                  </Box>
                )}
              </AppTooltip>
            </ButtonBase>
          ))}
        </Box>
      )}
    </DashboardCard>
  );
};
