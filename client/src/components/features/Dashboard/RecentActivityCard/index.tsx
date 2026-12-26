import HistoryOutlined from "@mui/icons-material/HistoryOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useNavigate } from "@tanstack/react-router";
import type React from "react";
import { useTranslation } from "react-i18next";
import { dashboardTileSx } from "@/components/features/Dashboard/constants";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import {
  activityEmphasis,
  activitySuffix,
  activityTarget,
  activityTimeLabel,
} from "@/components/features/Dashboard/helpers";
import { ActivityMeta } from "@/components/features/Dashboard/RecentActivityCard/_components/ActivityMeta";
import {
  HEADER_SX,
  ICONS,
  ITEM_SX,
  TIME_SX,
  TITLE_SX,
} from "@/components/features/Dashboard/RecentActivityCard/constants";
import {
  activityKey,
  toneColor,
} from "@/components/features/Dashboard/RecentActivityCard/helpers";
import type { Props } from "@/components/features/Dashboard/RecentActivityCard/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { formatDateTime } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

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
                  <Box sx={HEADER_SX}>
                    <Box sx={TITLE_SX}>
                      {activityEmphasis(t, item)}
                      {activitySuffix(t, item)}
                    </Box>
                    <AppTooltip title={formatDateTime(item.timestamp, culture)}>
                      <Box
                        component="time"
                        dateTime={item.timestamp}
                        sx={TIME_SX}
                      >
                        {activityTimeLabel(item.timestamp, culture)}
                      </Box>
                    </AppTooltip>
                  </Box>
                  <ActivityMeta item={item} tone={tone} />
                </Box>
              </ButtonBase>
            );
          })}
        </Box>
      )}
    </DashboardCard>
  );
};
