import type React from "react";
import Box from "@mui/material/Box";
import { TEXT_ELLIPSIS_SX } from "@/constants/display";
import { useI18n } from "@/contexts/I18nContext";

const DISPLAY_FONT =
  '"Bricolage Grotesque Variable", var(--font-ui), sans-serif';

const ROOT_SX = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
  minHeight: "34px",
} as const;

const TITLE_SX = {
  m: 0,
  fontFamily: DISPLAY_FONT,
  fontSize: { xs: "20px", md: "24px" },
  fontWeight: 600,
  fontVariationSettings: '"opsz" 48',
  letterSpacing: "-0.025em",
  lineHeight: 1.1,
  color: "var(--text)",
  ...TEXT_ELLIPSIS_SX,
} as const;

const NAME_SX = {
  fontWeight: 800,
  background:
    "linear-gradient(100deg, var(--accent) 0%, color-mix(in srgb, var(--accent) 55%, var(--cyan)) 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
} as const;

const STATUS_SX = {
  display: { xs: "none", sm: "inline-flex" },
  alignItems: "center",
  gap: "6px",
  flexShrink: 0,
  height: "30px",
  pl: "12px",
  pr: "12px",
  borderRadius: "999px",
  background: "var(--s1)",
  border: "1px solid var(--border)",
  boxShadow: "0 1px 2px color-mix(in srgb, var(--text) 5%, transparent)",
  fontFamily: "var(--font-ui)",
  fontSize: "12px",
  fontWeight: 500,
  letterSpacing: "-0.005em",
  color: "var(--text-secondary)",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
} as const;

const DOT_SX = {
  width: 7,
  height: 7,
  borderRadius: "50%",
  background: "var(--green)",
  boxShadow: "0 0 0 3px color-mix(in srgb, var(--green) 20%, transparent)",
  mr: "2px",
} as const;

const DAY_SX = {
  color: "var(--text)",
  fontWeight: 700,
  letterSpacing: "-0.01em",
} as const;

const TIME_SX = {
  color: "var(--muted2)",
  fontWeight: 500,
} as const;

const formatDay = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short" });

const formatTime = (iso: string, locale: string) =>
  new Date(iso).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });

interface Props {
  firstName: string;
  lastScanAt: string | null;
}

export const DashboardGreeting: React.FC<Props> = ({
  firstName,
  lastScanAt,
}) => {
  const { t, culture } = useI18n();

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
            {formatDay(lastScanAt, culture)}
          </Box>
          <Box component="span" sx={TIME_SX}>
            {formatTime(lastScanAt, culture)}
          </Box>
        </Box>
      )}
    </Box>
  );
};
