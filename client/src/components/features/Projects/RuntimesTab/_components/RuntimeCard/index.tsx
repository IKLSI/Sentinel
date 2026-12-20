import Box from "@mui/material/Box";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import {
  EOL_COLOR,
  RUNTIME_STATUS,
} from "@/components/features/Projects/constants";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import { getDaysLabel } from "@/components/features/Projects/helpers";
import {
  bodySx,
  cardSx,
  daysLabelSx,
  eolDateSx,
  footerLabelSx,
  footerSx,
  headSx,
  identitySx,
  nameSx,
  otherVersionsSx,
  timelineLegendSx,
  timelineSx,
  todayMarkerStyle,
  trackFillStyle,
  trackSx,
  versionsSx,
} from "@/components/features/Projects/RuntimesTab/_components/RuntimeCard/constants";
import type { Props } from "@/components/features/Projects/RuntimesTab/_components/RuntimeCard/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { FindingKind } from "@/enums";
import { formatDate } from "@/formatters/date";

export const RuntimeCard = memo<Props>(({ runtime, locale }) => {
  const { t } = useTranslation();
  const colors = EOL_COLOR[runtime.eolStatus];
  const status = RUNTIME_STATUS[runtime.eolStatus];
  const ticketActionable =
    runtime.isEol === true && !runtime.isMinimumConstraint;
  const otherVersions = runtime.versions.filter(
    (version) => version !== runtime.version,
  );

  return (
    <Box component="article" sx={cardSx}>
      <Box sx={bodySx}>
        <Box sx={headSx}>
          <Box sx={identitySx}>
            <Box component="h3" sx={nameSx}>
              {runtime.name}
            </Box>
            <Box sx={versionsSx}>
              {runtime.isMinimumConstraint ? (
                <AppTooltip title={t("tech_health.runtime.minimum_hint")}>
                  <span>{`≥ ${runtime.version}`}</span>
                </AppTooltip>
              ) : (
                <span>{runtime.version}</span>
              )}
              {otherVersions.length > 0 && (
                <Box component="span" sx={otherVersionsSx}>
                  {`+ ${otherVersions.join(" · ")}`}
                </Box>
              )}
            </Box>
          </Box>
          <StatusChip variant={status.variant}>{t(status.labelKey)}</StatusChip>
        </Box>

        <Box sx={timelineSx}>
          <Box sx={trackSx}>
            <span
              style={trackFillStyle(runtime.eolProgressPercent, colors.stripe)}
            />
            {runtime.eolDate && (
              <span
                style={todayMarkerStyle(
                  runtime.eolProgressPercent,
                  colors.stripe,
                )}
              />
            )}
          </Box>
          <Box sx={timelineLegendSx}>
            <Box component="span" sx={daysLabelSx(colors.text)}>
              {getDaysLabel(runtime, t)}
            </Box>
            {runtime.eolDate && (
              <Box component="span" sx={eolDateSx}>
                {t("tech_health.runtime.eol_on", {
                  date: formatDate(runtime.eolDate, locale),
                })}
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      {(runtime.linkedTicket || ticketActionable) && (
        <Box sx={footerSx}>
          <Box component="span" sx={footerLabelSx}>
            {t("tech_health.table.ticket")}
          </Box>
          <FindingTicketCell
            kind={FindingKind.EolRuntime}
            findingKey={runtime.findingKey}
            linkedTicket={runtime.linkedTicket}
            actionable={ticketActionable}
          />
        </Box>
      )}
    </Box>
  );
});
RuntimeCard.displayName = "RuntimeCard";
