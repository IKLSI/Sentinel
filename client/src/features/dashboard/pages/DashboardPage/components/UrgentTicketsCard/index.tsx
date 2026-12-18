import type React from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import BoltOutlined from "@mui/icons-material/BoltOutlined";
import BugReportOutlined from "@mui/icons-material/BugReportOutlined";
import PersonOffOutlined from "@mui/icons-material/PersonOffOutlined";
import SecurityOutlined from "@mui/icons-material/SecurityOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import { useNavigate } from "@tanstack/react-router";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { PRIORITY_TONES } from "@/constants/severities";
import { useI18n } from "@/contexts/I18nContext";
import type { UrgentTicket } from "@/domains/dashboard/types";
import { CardLink } from "@/features/dashboard/pages/DashboardPage/components/CardLink";
import { DashboardCard } from "@/features/dashboard/pages/DashboardPage/components/DashboardCard";
import {
  DASHBOARD_ROW_SX,
  dashboardIconTileSx,
} from "@/features/dashboard/pages/DashboardPage/constants";

interface Props {
  tickets: UrgentTicket[];
}

const TYPE_ICONS = {
  security: { Icon: SecurityOutlined, color: "var(--red)" },
  performance: { Icon: BoltOutlined, color: "var(--yellow)" },
} as const;

const DEFAULT_TYPE_ICON = { Icon: BugReportOutlined, color: "var(--muted2)" };

const INITIALS_LENGTH = 2;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, INITIALS_LENGTH)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

const LIST_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
} as const;

const ROW_SX = {
  ...DASHBOARD_ROW_SX,
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr) auto",
  alignItems: "center",
  gap: "12px",
} as const;

const TITLE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: 1.35,
  letterSpacing: "-0.01em",
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

const META_SX = {
  mt: "3px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: 0,
  fontSize: "11.5px",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

const badgeSx = (tone: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    height: "17px",
    px: "6px",
    borderRadius: "5px",
    flexShrink: 0,
    fontSize: "10.5px",
    fontWeight: 650,
    letterSpacing: "0.01em",
    color: tone,
    background: `color-mix(in srgb, ${tone} 10%, transparent)`,
    boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${tone} 18%, transparent)`,
  }) as const;

const SEPARATOR_SX = {
  color: "var(--muted)",
  fontWeight: 700,
  flexShrink: 0,
} as const;

const REFERENCE_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "10.5px",
  flexShrink: 0,
} as const;

const AVATAR_SX = {
  width: 26,
  height: 26,
  borderRadius: "50%",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
} as const;

export const UrgentTicketsCard: React.FC<Props> = ({ tickets }) => {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <DashboardCard
      title={t("dashboard.tickets.title")}
      action={
        <CardLink
          label={t("dashboard.tickets.see_all")}
          onClick={() => navigate({ to: "/tickets" })}
        />
      }
    >
      {tickets.length === 0 ? (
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
          {tickets.map((ticket) => {
            const tone = PRIORITY_TONES[ticket.priority];
            const { Icon, color: iconColor } =
              TYPE_ICONS[ticket.type as keyof typeof TYPE_ICONS] ??
              DEFAULT_TYPE_ICON;

            return (
              <ButtonBase
                key={ticket.id}
                onClick={() =>
                  navigate({ to: "/tickets/$id", params: { id: ticket.id } })
                }
                sx={ROW_SX}
              >
                <Box sx={dashboardIconTileSx(iconColor)}>
                  <Icon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={TITLE_SX} title={ticket.title}>
                    {ticket.title}
                  </Box>
                  <Box sx={META_SX}>
                    <Box component="span" sx={badgeSx(tone)}>
                      {t(`dashboard.tickets.priority.${ticket.priority}`)}
                    </Box>
                    <Box component="span" aria-hidden sx={SEPARATOR_SX}>
                      ·
                    </Box>
                    <Box component="span" sx={REFERENCE_SX}>
                      {ticket.reference}
                    </Box>
                    {ticket.projectName && (
                      <>
                        <Box component="span" aria-hidden sx={SEPARATOR_SX}>
                          ·
                        </Box>
                        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
                          {ticket.projectName}
                        </Box>
                      </>
                    )}
                  </Box>
                </Box>
                <AppTooltip
                  title={
                    ticket.assignedToName ?? t("dashboard.tickets.unassigned")
                  }
                >
                  {ticket.assignedToName ? (
                    <Box
                      sx={{
                        ...AVATAR_SX,
                        background: "var(--accent-subtle)",
                        color: "var(--accent)",
                        fontWeight: 700,
                        fontSize: "10.5px",
                      }}
                    >
                      {initials(ticket.assignedToName)}
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        ...AVATAR_SX,
                        border: "1.5px dashed var(--border2)",
                        color: "var(--muted2)",
                      }}
                    >
                      <PersonOffOutlined sx={{ fontSize: 13 }} />
                    </Box>
                  )}
                </AppTooltip>
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </DashboardCard>
  );
};
