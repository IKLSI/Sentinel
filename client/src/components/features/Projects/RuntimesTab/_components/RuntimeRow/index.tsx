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
  daysLabelSx,
  deadlineSx,
  meterFillStyle,
  meterSx,
  otherVersionsSx,
  versionSx,
} from "@/components/features/Projects/RuntimesTab/_components/RuntimeRow/constants";
import type { Props } from "@/components/features/Projects/RuntimesTab/_components/RuntimeRow/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { StatusChip } from "@/components/ui/common/StatusChip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { FindingKind } from "@/enums";
import { formatDate } from "@/formatters/date";

export const RuntimeRow = memo<Props>(({ runtime, index, locale }) => {
  const { t } = useTranslation();
  const urgency = runtime.eolStatus;
  const colors = EOL_COLOR[urgency];
  const status = RUNTIME_STATUS[urgency];
  const otherVersions = runtime.versions.filter(
    (version) => version !== runtime.version,
  );

  return (
    <TR index={index}>
      <TD>
        <TruncatedText mono strong text={runtime.name} />
      </TD>
      <TD muted>
        {runtime.isMinimumConstraint ? (
          <AppTooltip title={t("tech_health.runtime.minimum_hint")}>
            <Box component="span" sx={versionSx}>
              {`≥ ${runtime.version}`}
            </Box>
          </AppTooltip>
        ) : (
          <Box component="span" sx={versionSx}>
            {runtime.version}
          </Box>
        )}
        {otherVersions.length > 0 && (
          <Box component="span" sx={otherVersionsSx}>
            {`+ ${otherVersions.join(" · ")}`}
          </Box>
        )}
      </TD>
      <TD>
        <StatusChip variant={status.variant}>{t(status.labelKey)}</StatusChip>
      </TD>
      <TD>
        <Box sx={deadlineSx}>
          <Box sx={meterSx}>
            <span
              style={{
                ...meterFillStyle,
                width: `${runtime.eolProgressPercent}%`,
                background: colors.stripe,
              }}
            />
          </Box>
          <Box component="span" sx={daysLabelSx} style={{ color: colors.text }}>
            {getDaysLabel(runtime, t)}
          </Box>
        </Box>
      </TD>
      <TD mono muted align="right">
        {formatDate(runtime.eolDate, locale)}
      </TD>
      <TD align="center">
        <FindingTicketCell
          kind={FindingKind.EolRuntime}
          findingKey={runtime.findingKey}
          linkedTicket={runtime.linkedTicket}
          actionable={runtime.isEol === true && !runtime.isMinimumConstraint}
        />
      </TD>
    </TR>
  );
});
RuntimeRow.displayName = "RuntimeRow";
