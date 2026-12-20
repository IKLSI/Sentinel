import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import {
  DAY_SX,
  DOT_SX,
  NAME_SX,
  ROOT_SX,
  STATUS_SX,
  TIME_SX,
  TITLE_SX,
} from "@/components/routes/App/Dashboard/_components/DashboardGreeting/constants";
import type { Props } from "@/components/routes/App/Dashboard/_components/DashboardGreeting/types";
import { formatShortDay, formatTime } from "@/formatters/date";
import { useLanguage } from "@/hooks/useLanguage";

export const DashboardGreeting: React.FC<Props> = ({
  firstName,
  lastScanAt,
}) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();

  return (
    <Box sx={ROOT_SX}>
      <Box component="h1" sx={TITLE_SX}>
        {t("dashboard.header.greeting")}{" "}
        <Box component="span" sx={NAME_SX}>
          {firstName}
        </Box>
      </Box>
      {lastScanAt && (
        <Box sx={STATUS_SX}>
          <Box sx={DOT_SX} />
          <Box component="span" sx={{ mr: "2px" }}>
            {t("dashboard.header.last_scan_label")}
          </Box>
          <Box component="span" sx={DAY_SX}>
            {formatShortDay(lastScanAt, culture)}
          </Box>
          <Box component="span" sx={TIME_SX}>
            {formatTime(lastScanAt, culture)}
          </Box>
        </Box>
      )}
    </Box>
  );
};
