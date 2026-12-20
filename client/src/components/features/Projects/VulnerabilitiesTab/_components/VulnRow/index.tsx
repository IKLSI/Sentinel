import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import Box from "@mui/material/Box";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import {
  riskConfigOf,
  vulnerabilityReferenceUrl,
} from "@/components/features/Projects/helpers";
import { SuppressionCell } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionCell";
import {
  knownExploitedIconSx,
  RISK_LEVELS,
  referenceSx,
  referencesSx,
  riskBarStyle,
  riskBarsSx,
  riskCellSx,
  riskLabelSx,
  scoreSx,
  tooltipLinesSx,
  versionSx,
} from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow/constants";
import { riskDetails } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow/formatters";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { VersionChange } from "@/components/ui/common/VersionChange";
import { NO_VALUE } from "@/constants/display";
import { FindingKind } from "@/enums";
import { formatPercent } from "@/formatters/number";

export const VulnRow = memo<{
  vuln: VulnerabilityRow;
  index: number;
}>(({ vuln, index }) => {
  const { t } = useTranslation();
  const riskConfig = riskConfigOf(vuln);

  return (
    <TR index={index}>
      <TD>
        <AppTooltip
          title={
            <Box sx={tooltipLinesSx}>
              {riskDetails(vuln, t).map((line) => (
                <span key={String(line)}>{line}</span>
              ))}
            </Box>
          }
        >
          <Box component="span" sx={riskCellSx}>
            <Box component="span" aria-hidden sx={riskBarsSx}>
              {RISK_LEVELS.map((level) => (
                <span
                  key={level}
                  style={riskBarStyle(
                    level,
                    level <= riskConfig.weight ? riskConfig.color : null,
                  )}
                />
              ))}
            </Box>
            <Box component="span" sx={riskLabelSx}>
              {t(riskConfig.labelKey)}
            </Box>
            {vuln.isKnownExploited && (
              <LocalFireDepartmentOutlined sx={knownExploitedIconSx} />
            )}
          </Box>
        </AppTooltip>
      </TD>
      <TD>
        <TruncatedText mono strong text={vuln.dependencyName} />
      </TD>
      <TD>
        <TruncatedText text={vuln.description} />
      </TD>
      <TD align="center">
        <Box component="span" sx={scoreSx}>
          {vuln.cvssScore > 0 ? vuln.cvssScore.toFixed(1) : NO_VALUE}
        </Box>
      </TD>
      <TD align="center">
        <Box component="span" sx={scoreSx}>
          {vuln.epssScore != null ? formatPercent(vuln.epssScore) : NO_VALUE}
        </Box>
      </TD>
      <TD>
        <Box sx={referencesSx}>
          <Box
            component="a"
            href={vulnerabilityReferenceUrl(vuln)}
            target="_blank"
            rel="noopener noreferrer"
            sx={referenceSx}
          >
            {vuln.cveAlias ?? vuln.cveId}
          </Box>
        </Box>
      </TD>
      <TD mono>
        <VersionChange
          sx={versionSx}
          current={vuln.dependencyVersion}
          arrowColor="var(--muted2)"
          target={vuln.fixedVersion ?? NO_VALUE}
          targetColor={vuln.fixedVersion ? "var(--green)" : "var(--muted)"}
          targetBold={!!vuln.fixedVersion}
        />
      </TD>
      <TD align="center">
        <FindingTicketCell
          kind={FindingKind.Vulnerability}
          findingKey={vuln.findingKey}
          linkedTicket={vuln.linkedTicket}
          actionable
        />
      </TD>
      <TD align="center">
        <SuppressionCell
          findingKey={vuln.findingKey}
          vulnerabilityLabel={vuln.cveAlias ?? vuln.cveId}
          suppression={vuln.suppression}
        />
      </TD>
    </TR>
  );
});
VulnRow.displayName = "VulnRow";
