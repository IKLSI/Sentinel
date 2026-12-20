import { SEVERITY_REASON_LABEL_KEYS } from "@/components/features/Projects/constants";
import type { VulnerabilityRow } from "@/components/features/Projects/filters";
import { DEPENDENCY_TYPE_PROD } from "@/components/features/Projects/filters";
import { formatPercent } from "@/formatters/number";
import type { Translate } from "@/types/i18n";

const severityReason = (vuln: VulnerabilityRow, t: Translate) =>
  t(
    SEVERITY_REASON_LABEL_KEYS[vuln.severity] ?? SEVERITY_REASON_LABEL_KEYS.Low,
  );

export const riskDetails = (vuln: VulnerabilityRow, t: Translate) =>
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
