import ShowChartOutlined from "@mui/icons-material/ShowChartOutlined";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "@/components/features/Dashboard/ChartFrame";
import { ChartTooltip } from "@/components/features/Dashboard/ChartTooltip";
import {
  CHART_AXIS_TICK,
  CHART_GRADIENT_ID,
} from "@/components/features/Dashboard/constants";
import { DashboardCard } from "@/components/features/Dashboard/DashboardCard";
import { scoreAxis } from "@/components/features/Dashboard/helpers";
import type { Props } from "@/components/features/Dashboard/ScoreTrendCard/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { formatShortDay } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

const CHART_MARGIN = { top: 8, right: 8, bottom: 0, left: 0 };
const Y_AXIS_WIDTH = 30;

const MINIMUM_POINTS = 1;
const SINGLE_POINT_DOT = {
  r: 5,
  fill: "var(--accent)",
  stroke: "var(--s1)",
  strokeWidth: 2,
};

export const ScoreTrendCard: React.FC<Props> = ({ history }) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();

  const { data, known } = useMemo(() => {
    const data = history.map((point) => ({
      label: formatShortDay(point.date, culture),
      score: point.score ?? null,
    }));
    const known = history
      .map((point) => point.score)
      .filter(
        (score): score is number => score !== null && score !== undefined,
      );
    return { data, known };
  }, [history, culture]);

  const { domain, ticks } = useMemo(() => scoreAxis(known), [known]);

  return (
    <DashboardCard title={t("dashboard.trend.title")} scrollable={false}>
      {known.length < MINIMUM_POINTS ? (
        <EmptyState
          icon={ShowChartOutlined}
          size="compact"
          title={t("dashboard.trend.empty_title")}
          subtitle={t("dashboard.trend.empty_subtitle")}
          sx={{ flex: 1 }}
        />
      ) : (
        <ChartFrame>
          <AreaChart data={data} margin={CHART_MARGIN}>
            <defs>
              <linearGradient
                id={CHART_GRADIENT_ID}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="var(--accent)"
                  stopOpacity={0.22}
                />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="3 4"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
              minTickGap={40}
              tick={CHART_AXIS_TICK}
              tickMargin={8}
            />
            <YAxis
              width={Y_AXIS_WIDTH}
              domain={domain}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              ticks={ticks}
              tick={CHART_AXIS_TICK}
            />
            <Tooltip
              content={
                <ChartTooltip
                  labels={{ score: t("dashboard.trend.tooltip_label") }}
                />
              }
              cursor={{ stroke: "var(--border2)" }}
            />
            <Area
              type="monotone"
              dataKey="score"
              connectNulls
              stroke="var(--accent)"
              strokeWidth={2.2}
              fill={`url(#${CHART_GRADIENT_ID})`}
              dot={known.length === MINIMUM_POINTS ? SINGLE_POINT_DOT : false}
              activeDot={{
                r: 4,
                fill: "var(--accent)",
                stroke: "var(--s1)",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ChartFrame>
      )}
    </DashboardCard>
  );
};
