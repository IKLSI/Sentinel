import PersonOffOutlined from "@mui/icons-material/PersonOffOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DASHBOARD_CODE_CHIP_SX,
  DASHBOARD_ITEM_META_SX,
} from "@/components/features/Dashboard/constants";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import { TicketPriorityIcon } from "@/components/features/Dashboard/UrgentTicketsCard/_components/TicketPriorityIcon";
import {
  ASSIGNEE_SX,
  LIST_SX,
  ROW_SX,
  TAB_LABEL_KEYS,
  TAB_TONES,
  TABS,
  TITLE_SX,
  UNASSIGNED_SX,
} from "@/components/features/Dashboard/UrgentTicketsCard/constants";
import { filterTickets } from "@/components/features/Dashboard/UrgentTicketsCard/helpers";
import type {
  Props,
  TicketTab,
} from "@/components/features/Dashboard/UrgentTicketsCard/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { SegmentedFilter } from "@/components/ui/common/SegmentedFilter";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { TYPE_LABEL_KEYS } from "@/constants/tickets";
import { initialsFromName } from "@/formatters/initials";
import { useAuth } from "@/hooks/useAuth";

export const UrgentTicketsCard: React.FC<Props> = ({ tickets }) => {
  const { t } = useTranslation();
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
