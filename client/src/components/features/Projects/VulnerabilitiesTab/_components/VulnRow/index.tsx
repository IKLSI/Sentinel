import BugReportOutlined from "@mui/icons-material/BugReportOutlined";
import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import CodeRounded from "@mui/icons-material/CodeRounded";
import GppMaybeOutlined from "@mui/icons-material/GppMaybeOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import LocalFireDepartmentRounded from "@mui/icons-material/LocalFireDepartmentRounded";
import OpenInNewRounded from "@mui/icons-material/OpenInNewRounded";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type React from "react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { SEV_CONFIG } from "@/components/features/Projects/constants";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import { DEPENDENCY_TYPE_PROD } from "@/components/features/Projects/filters";
import {
  riskConfigOf,
  vulnerabilityReferenceUrl,
} from "@/components/features/Projects/helpers";
import { RiskBars } from "@/components/features/Projects/VulnerabilitiesTab/_components/RiskBars";
import { SuppressionCell } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionCell";
import { VulnDetail } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnDetail";
import {
  alertFlagIconSx,
  alertFlagSx,
  cvssSx,
  devFlagSx,
  epssFillStyle,
  epssSx,
  epssTrackSx,
  externalIconSx,
  INTERACTIVE_SELECTOR,
  metaIconSx,
  metaSx,
  mutedSx,
  packageNameSx,
  packageSx,
  packageVersionSx,
  referenceSx,
  riskCellSx,
  rowToggleSx,
  titleSx,
  tooltipLinesSx,
  versionSx,
} from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow/constants";
import type { Props } from "@/components/features/Projects/VulnerabilitiesTab/_components/VulnRow/types";
import { riskDetails } from "@/components/features/Projects/VulnerabilitiesTab/formatters";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { VersionChange } from "@/components/ui/common/VersionChange";
import { NO_VALUE } from "@/constants/display";
import { FindingKind, VulnerabilitySeverity } from "@/enums";
import { formatPercent } from "@/formatters/number";

export const VulnRow = memo<Props>(
  ({ vuln, columnCount, expanded, onToggle }) => {
    const { t } = useTranslation();
    const { color, labelKey, weight } = riskConfigOf(vuln);
    const reference = vuln.cveAlias ?? vuln.cveId;
    const severity = SEV_CONFIG[vuln.severity];

    const toggle = () => onToggle(vuln.id);

    const handleRowClick = (event: React.MouseEvent<HTMLTableRowElement>) => {
      const target = event.target as Element;
      if (!event.currentTarget.contains(target)) return;
      if (target.closest(INTERACTIVE_SELECTOR)) return;
      toggle();
    };

    return (
      <>
        <TR selected={expanded} onClick={handleRowClick}>
          <TD>
            <AppTooltip
              title={
                <Box sx={tooltipLinesSx}>
                  <strong>{t(labelKey)}</strong>
                  {riskDetails(vuln, t).map((line) => (
                    <span key={String(line)}>{line}</span>
                  ))}
                </Box>
              }
            >
              <Box
                component="span"
                role="img"
                aria-label={t(labelKey)}
                sx={riskCellSx}
              >
                <RiskBars weight={weight} color={color} />
              </Box>
            </AppTooltip>
          </TD>
          <TD>
            <Box sx={titleSx}>
              <TruncatedText strong fontSize="13px" text={vuln.description} />
            </Box>
            <Box sx={metaSx}>
              <Box component="span" sx={packageSx}>
                <Inventory2Outlined sx={metaIconSx} />
                <Box component="span" sx={packageNameSx}>
                  {vuln.dependencyName}
                </Box>
                <Box component="span" sx={packageVersionSx}>
                  {`@${vuln.dependencyVersion}`}
                </Box>
              </Box>
              <Box
                component="a"
                href={vulnerabilityReferenceUrl(vuln)}
                target="_blank"
                rel="noopener noreferrer"
                sx={referenceSx}
              >
                <GppMaybeOutlined sx={metaIconSx} />
                {reference}
                <OpenInNewRounded sx={externalIconSx} />
              </Box>
              {vuln.isMaliciousPackage && (
                <AppTooltip title={t("tech_health.risk.malicious_package")}>
                  <Box component="span" sx={alertFlagSx}>
                    <BugReportOutlined sx={alertFlagIconSx} />
                    {t("tech_health.risk.malicious_flag")}
                  </Box>
                </AppTooltip>
              )}
              {vuln.isKnownExploited && (
                <AppTooltip title={t("tech_health.risk.known_exploited")}>
                  <Box component="span" sx={alertFlagSx}>
                    <LocalFireDepartmentRounded sx={alertFlagIconSx} />
                    {t("tech_health.risk.exploited_flag")}
                  </Box>
                </AppTooltip>
              )}
              {vuln.dependencyType !== DEPENDENCY_TYPE_PROD && (
                <AppTooltip title={t("tech_health.risk.dev_dependency")}>
                  <Box component="span" role="img" sx={devFlagSx}>
                    <CodeRounded sx={metaIconSx} />
                  </Box>
                </AppTooltip>
              )}
            </Box>
          </TD>
          <TD align="center">
            {vuln.cvssScore > 0 ? (
              <AppTooltip title={t(severity.labelKey)}>
                <Box
                  component="span"
                  sx={cvssSx(
                    severity.color,
                    vuln.severity === VulnerabilitySeverity.Critical,
                  )}
                >
                  {vuln.cvssScore.toFixed(1)}
                </Box>
              </AppTooltip>
            ) : (
              <Box component="span" sx={mutedSx}>
                {NO_VALUE}
              </Box>
            )}
          </TD>
          <TD align="center">
            {vuln.epssScore != null ? (
              <Box component="span" sx={epssSx}>
                <Box component="span" sx={epssTrackSx}>
                  <span style={epssFillStyle(vuln.epssScore)} />
                </Box>
                {formatPercent(vuln.epssScore)}
              </Box>
            ) : (
              <Box component="span" sx={mutedSx}>
                {NO_VALUE}
              </Box>
            )}
          </TD>
          <TD>
            <VersionChange
              sx={versionSx}
              current={vuln.dependencyVersion}
              arrowColor="var(--muted)"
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
              vulnerabilityLabel={reference}
              suppression={vuln.suppression}
            />
          </TD>
          <TD align="center">
            <IconButton
              aria-expanded={expanded}
              aria-label={t("tech_health.vuln_detail.toggle")}
              onClick={toggle}
              sx={rowToggleSx(expanded)}
            >
              <ChevronRightRounded />
            </IconButton>
          </TD>
        </TR>
        {expanded && <VulnDetail vuln={vuln} columnCount={columnCount} />}
      </>
    );
  },
);
VulnRow.displayName = "VulnRow";
