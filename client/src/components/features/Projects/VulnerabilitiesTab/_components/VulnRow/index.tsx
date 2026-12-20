import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import Box from "@mui/material/Box";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { SEVERITY_REASON_LABEL_KEYS } from "@/components/features/Projects/constants";
import { FindingTicketCell } from "@/components/features/Projects/FindingTicketCell";
import {
  DEPENDENCY_TYPE_PROD,
  type VulnerabilityRow,
} from "@/components/features/Projects/filters";
import {
  riskConfigOf,
  vulnerabilityReferenceUrl,
} from "@/components/features/Projects/helpers";
import { SuppressionCell } from "@/components/features/Projects/VulnerabilitiesTab/_components/SuppressionCell";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { TruncatedText } from "@/components/ui/common/TruncatedText";
import { TD } from "@/components/ui/common/table/TD";
import { TR } from "@/components/ui/common/table/TR";
import { VersionChange } from "@/components/ui/common/VersionChange";
import { NO_VALUE } from "@/constants/display";
import { FindingKind } from "@/enums";
import { formatPercent } from "@/formatters/number";
import type { Translate } from "@/types/i18n";

const referenceSx = {
  fontFamily: "var(--font-mono)",
  fontSize: "10px",
  color: "var(--cyan)",
  background: "var(--cyan-subtle)",
  px: "7px",
  py: "3px",
  borderRadius: "var(--r-xs)",
  textDecoration: "underline",
  whiteSpace: "nowrap",
} as const;

const scoreSx = {
  fontVariantNumeric: "tabular-nums",
  fontSize: "11px",
  color: "var(--text)",
} as const;

const referencesSx = { display: "flex", alignItems: "center", gap: "6px" };

const versionSx = { whiteSpace: "nowrap" } as const;

const RISK_LEVELS = [1, 2, 3, 4] as const;

const severityReason = (vuln: VulnerabilityRow, t: Translate) =>
  t(
    SEVERITY_REASON_LABEL_KEYS[vuln.severity] ?? SEVERITY_REASON_LABEL_KEYS.Low,
  );

const riskDetails = (vuln: VulnerabilityRow, t: Translate) =>
  [
    vuln.isMaliciousPackage && t("tech_health.risk.malicious_package"),
    vuln.isKnownExploited && t("tech_health.risk.known_exploited"),
    !vuln.isMaliciousPackage &&
      `${severityReason(vuln, t)}${
        vuln.cvssScore > 0
          ? ` (${t("tech_health.risk.cvss", { score: vuln.cvssScore.toFixed(1) })})`
          : ""
      }`,
    vuln.epssScore != null &&
      t("tech_health.risk.exploitation_probability", {
        value: formatPercent(vuln.epssScore),
      }),
    vuln.dependencyType !== DEPENDENCY_TYPE_PROD &&
      t("tech_health.risk.dev_dependency"),
  ].filter(Boolean);

const tooltipLinesSx = {
  display: "flex",
  flexDirection: "column",
  gap: "3px",
} as const;

const riskCellSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
} as const;

const riskBarsSx = {
  display: "inline-flex",
  alignItems: "flex-end",
  gap: "2px",
} as const;

const riskLabelSx = {
  fontSize: "12px",
  color: "var(--text)",
  whiteSpace: "nowrap",
} as const;

const knownExploitedIconSx = { fontSize: 14, color: "var(--red)" } as const;

const riskBarStyle = (level: number, filledColor: string | null) => ({
  width: 3,
  height: 4 + level * 3,
  borderRadius: 1,
  background: filledColor ?? "var(--border2)",
});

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
