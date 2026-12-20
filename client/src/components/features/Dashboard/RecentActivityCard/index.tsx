import AddRounded from "@mui/icons-material/AddRounded";
import CheckRounded from "@mui/icons-material/CheckRounded";
import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  DASHBOARD_CODE_CHIP_SX,
  DASHBOARD_ITEM_META_SX,
  DASHBOARD_ITEM_TITLE_SX,
  DASHBOARD_ROW_SX,
  DASHBOARD_TILE_SIZE,
  dashboardTileSx,
} from "@/components/features/Dashboard/constants";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import {
  activityEmphasis,
  activitySuffix,
  activityTarget,
  activityTimeLabel,
} from "@/components/features/Dashboard/helpers";
import type { Props } from "@/components/features/Dashboard/RecentActivityCard/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import type { ActivityItem } from "@/domains/dashboard/types";
import { formatDateTime } from "@/formatters/date";
import { tint } from "@/helpers/tint";
import { useLanguage } from "@/hooks/useLanguage";

const TONE_COLORS: Record<string, string> = {
  red: "var(--red)",
  green: "var(--green)",
  accent: "var(--accent)",
};

const ICONS = {
  resolved: CheckRounded,
  created: AddRounded,
  vuln: ShieldOutlined,
} as const;

const CVSS_DECIMALS = 1;

const ITEM_SX = {
  ...DASHBOARD_ROW_SX,
  minHeight: 48,
  py: "7px",
  display: "grid",
  gridTemplateColumns: `${DASHBOARD_TILE_SIZE}px minmax(0, 1fr) auto`,
  alignItems: "center",
  columnGap: "12px",
  "&.Mui-disabled": { opacity: 1 },
} as const;

const TITLE_SX = {
  ...DASHBOARD_ITEM_TITLE_SX,
  ...TEXT_ELLIPSIS_SX,
} as const;

const scoreChipSx = (tone: string) =>
  ({
    flexShrink: 0,
    height: "14px",
    px: "5px",
    display: "inline-flex",
    alignItems: "center",
    borderRadius: "4px",
    fontSize: "10px",
    fontWeight: 700,
    color: tone,
    background: tint(tone, 12),
  }) as const;

const TIME_SX = {
  alignSelf: "end",
  lineHeight: "14px",
  fontSize: "11.5px",
  color: "var(--muted)",
  whiteSpace: "nowrap",
} as const;

const toneColor = (item: ActivityItem) =>
  TONE_COLORS[item.color] ?? TONE_COLORS.accent;

const activityKey = (item: ActivityItem) =>
  `${item.timestamp}-${item.type ?? ""}-${item.ticketId ?? ""}-${item.projectId ?? ""}`;

const ActivityMeta: React.FC<{ item: ActivityItem; tone: string }> = ({
  item,
  tone,
}) => {
  if (item.type === "vuln")
    return (
      <Box sx={DASHBOARD_ITEM_META_SX}>
        {item.vulnCveId && (
          <Box component="span" sx={DASHBOARD_CODE_CHIP_SX}>
            {item.vulnCveId}
          </Box>
        )}
        {item.vulnCvssScore !== null && item.vulnCvssScore !== undefined && (
          <Box component="span" sx={scoreChipSx(tone)}>
            CVSS {item.vulnCvssScore.toFixed(CVSS_DECIMALS)}
          </Box>
        )}
        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
          {item.projectName}
          {item.vulnOtherCount ? ` +${item.vulnOtherCount}` : ""}
        </Box>
      </Box>
    );

  const showsReference = !!item.reference && (item.count ?? 0) <= 1;
  if (!showsReference && !item.detail) return null;

  return (
    <Box sx={DASHBOARD_ITEM_META_SX}>
      {showsReference && (
        <Box component="span" sx={DASHBOARD_CODE_CHIP_SX}>
          {item.reference}
        </Box>
      )}
      {item.detail && (
        <Box component="span" sx={TEXT_ELLIPSIS_SX}>
          {item.detail}
        </Box>
      )}
    </Box>
  );
};

export const RecentActivityCard: React.FC<Props> = ({ activity }) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();
  const navigate = useNavigate();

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
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          {activity.map((item) => {
            const tone = toneColor(item);
            const Icon =
              ICONS[item.type as keyof typeof ICONS] ?? HistoryOutlined;
            const target = activityTarget(item);

            return (
              <ButtonBase
                key={activityKey(item)}
                disabled={!target}
                onClick={() => target && navigate(target)}
                sx={ITEM_SX}
              >
                <Box sx={dashboardTileSx(tone)}>
                  <Icon sx={{ fontSize: 17 }} />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box sx={TITLE_SX}>
                    {activityEmphasis(t, item)}
                    {activitySuffix(t, item)}
                  </Box>
                  <ActivityMeta item={item} tone={tone} />
                </Box>
                <AppTooltip title={formatDateTime(item.timestamp, culture)}>
                  <Box component="time" dateTime={item.timestamp} sx={TIME_SX}>
                    {activityTimeLabel(item.timestamp, culture)}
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
