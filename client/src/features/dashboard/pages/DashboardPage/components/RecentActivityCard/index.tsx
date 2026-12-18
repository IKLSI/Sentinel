import type React from "react";
import { Fragment } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import AddOutlined from "@mui/icons-material/AddOutlined";
import CheckOutlined from "@mui/icons-material/CheckOutlined";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import { useNavigate } from "@tanstack/react-router";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { useI18n } from "@/contexts/I18nContext";
import type { ActivityItem } from "@/domains/dashboard/types";
import { DashboardCard } from "@/features/dashboard/pages/DashboardPage/components/DashboardCard";
import {
  DASHBOARD_ACTIVITY_LIMIT,
  DASHBOARD_ROW_SX,
  dashboardIconTileSx,
} from "@/features/dashboard/pages/DashboardPage/constants";
import {
  activityDetail,
  activityEmphasis,
  activitySuffix,
  activityTarget,
} from "@/features/dashboard/pages/DashboardPage/helpers";
import { formatDateTime, formatElapsedParts } from "@/formatters/date";

interface Props {
  activity: ActivityItem[];
}

const TONE_COLORS: Record<string, string> = {
  red: "var(--red)",
  green: "var(--green)",
  accent: "var(--accent)",
};

const ICONS = {
  resolved: CheckOutlined,
  created: AddOutlined,
  vuln: ReportProblemOutlined,
} as const;

const ITEM_SX = {
  ...DASHBOARD_ROW_SX,
  display: "grid",
  gridTemplateColumns: "36px minmax(0, 1fr) auto",
  alignItems: "center",
  columnGap: "12px",
  "&.Mui-disabled": { opacity: 1 },
} as const;

const TITLE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  lineHeight: 1.35,
  letterSpacing: "-0.01em",
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

const DETAIL_SEPARATOR = " · ";

const DETAIL_SX = {
  mt: "3px",
  minHeight: "17px",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  minWidth: 0,
  fontSize: "11.5px",
  color: "var(--muted2)",
  whiteSpace: "nowrap",
} as const;

const SEPARATOR_SX = {
  color: "var(--muted)",
  fontWeight: 700,
  flexShrink: 0,
} as const;

const TIME_SX = {
  display: "inline-flex",
  alignItems: "baseline",
  gap: "3px",
  whiteSpace: "nowrap",
} as const;

const TIME_VALUE_SX = {
  fontFamily: '"Bricolage Grotesque Variable", var(--font-ui), sans-serif',
  fontSize: "14px",
  fontWeight: 650,
  letterSpacing: "-0.02em",
  lineHeight: 1,
  color: "var(--text-secondary)",
  fontVariantNumeric: "tabular-nums",
} as const;

const TIME_UNIT_SX = {
  fontSize: "10.5px",
  fontWeight: 500,
  lineHeight: 1,
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;

const toneColor = (item: ActivityItem) =>
  TONE_COLORS[item.color] ?? TONE_COLORS.accent;

const activityKey = (item: ActivityItem) =>
  `${item.timestamp}-${item.type ?? ""}-${item.ticketId ?? ""}-${item.projectId ?? ""}`;

export const RecentActivityCard: React.FC<Props> = ({ activity }) => {
  const { t, culture } = useI18n();
  const navigate = useNavigate();
  const visibleActivity = activity.slice(0, DASHBOARD_ACTIVITY_LIMIT);

  return (
    <DashboardCard title={t("dashboard.activity.title")}>
      {activity.length === 0 ? (
        <EmptyState
          icon={HistoryOutlined}
          size="compact"
          title={t("dashboard.activity.empty_title")}
          subtitle={t("dashboard.activity.empty_subtitle")}
          sx={{ flex: 1 }}
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {visibleActivity.map((item) => {
            const color = toneColor(item);
            const Icon =
              ICONS[item.type as keyof typeof ICONS] ?? HistoryOutlined;
            const detailParts =
              activityDetail(t, item)?.split(DETAIL_SEPARATOR) ?? [];
            const target = activityTarget(item);
            const elapsed = formatElapsedParts(item.timestamp, culture);

            return (
              <ButtonBase
                key={activityKey(item)}
                disabled={!target}
                onClick={() => target && navigate(target)}
                sx={ITEM_SX}
              >
                <Box sx={dashboardIconTileSx(color)}>
                  <Icon sx={{ fontSize: 18 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={TITLE_SX}>
                    {activityEmphasis(t, item)}
                    {activitySuffix(t, item)}
                  </Box>
                  <Box sx={DETAIL_SX}>
                    {detailParts.map((part) => (
                      <Fragment key={part}>
                        {part !== detailParts[0] && (
                          <Box component="span" aria-hidden sx={SEPARATOR_SX}>
                            ·
                          </Box>
                        )}
                        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
                          {part}
                        </Box>
                      </Fragment>
                    ))}
                  </Box>
                </Box>
                <AppTooltip title={formatDateTime(item.timestamp, culture)}>
                  <Box component="time" dateTime={item.timestamp} sx={TIME_SX}>
                    <Box component="span" sx={TIME_VALUE_SX}>
                      {elapsed.value}
                    </Box>
                    <Box component="span" sx={TIME_UNIT_SX}>
                      {elapsed.unit}
                    </Box>
                  </Box>
                </AppTooltip>
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </DashboardCard>
  );
};
