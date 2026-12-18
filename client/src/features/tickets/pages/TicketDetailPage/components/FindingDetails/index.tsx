import type React from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import { TonePill } from "@/components/ui/common/TonePill";
import { SEVERITY_TONES } from "@/constants/severities";
import { ecosystemLabel } from "@/constants/ecosystems";
import { NO_VALUE } from "@/constants/display";
import { useT } from "@/contexts/I18nContext";
import type { TicketFinding } from "@/domains/tickets/types";
import type { VulnerabilitySeverity } from "@/enums";
import { formatPercent } from "@/features/projects/pages/ProjectDetailPage/helpers";

const GRID_SX = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
  gap: "1px",
  background: "var(--border)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  overflow: "hidden",
} as const;

const CELL_SX = {
  background: "var(--s1)",
  p: "12px 16px",
  minWidth: 0,
} as const;

const LABEL_SX = {
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: "var(--muted2)",
  mb: "6px",
} as const;

const VALUE_SX = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text)",
  display: "flex",
  alignItems: "center",
  gap: "6px",
  flexWrap: "wrap",
  minWidth: 0,
} as const;

const VERSION_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
} as const;

interface Props {
  finding: TicketFinding;
}

export const FindingDetails: React.FC<Props> = ({ finding }) => {
  const t = useT();
  const targetVersion = finding.fixedVersion ?? finding.latestVersion;
  const severity = finding.severity as VulnerabilitySeverity | null;

  const cells: { key: string; label: string; value: React.ReactNode }[] = [
    {
      key: "package",
      label: t("tickets.finding.package"),
      value: (
        <>
          {finding.dependencyName}
          <Box component="span" sx={{ color: "var(--border2)" }}>
            ·
          </Box>
          <Box
            component="span"
            sx={{ fontWeight: 500, color: "var(--muted2)" }}
          >
            {ecosystemLabel(finding.ecosystem)}
          </Box>
        </>
      ),
    },
    {
      key: "version",
      label: t("tickets.finding.version"),
      value: (
        <Box component="span" sx={VERSION_SX}>
          <Box component="span" sx={{ color: "var(--muted)" }}>
            {finding.installedVersion}
          </Box>
          {targetVersion && (
            <>
              <Box component="span" sx={{ color: "var(--muted)", mx: "4px" }}>
                →
              </Box>
              <Box component="span" sx={{ color: "var(--green)" }}>
                {targetVersion}
              </Box>
            </>
          )}
        </Box>
      ),
    },
    {
      key: "dependency",
      label: t("tickets.finding.dependency"),
      value: t("tickets.finding.dependency_value", {
        relation: t(
          finding.isDirect
            ? "tickets.finding.direct"
            : "tickets.finding.transitive",
        ),
        scope: t(
          finding.dependencyType === "Dev"
            ? "tickets.finding.scope_dev"
            : "tickets.finding.scope_prod",
        ),
      }),
    },
    ...(severity
      ? [
          {
            key: "severity",
            label: t("tickets.finding.severity"),
            value: (
              <Box
                component="span"
                sx={{
                  color: SEVERITY_TONES[severity],
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {finding.cvssScore !== null
                  ? finding.cvssScore.toFixed(1)
                  : t(`tickets.finding.severity_${severity}`)}
              </Box>
            ),
          },
          {
            key: "reference",
            label: t("tickets.finding.reference"),
            value:
              finding.reference && finding.referenceUrl ? (
                <Link
                  href={finding.referenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    ...VERSION_SX,
                    color: "var(--cyan)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {finding.reference}
                  <OpenInNewOutlined sx={{ fontSize: 13 }} />
                </Link>
              ) : (
                (finding.reference ?? NO_VALUE)
              ),
          },
          {
            key: "exploitation",
            label: t("tickets.finding.exploitation"),
            value: finding.isKnownExploited ? (
              <TonePill tone="var(--red)" dot>
                {t("tickets.finding.known_exploited")}
              </TonePill>
            ) : finding.epssScore !== null ? (
              t("tickets.finding.epss", {
                percent: formatPercent(finding.epssScore),
              })
            ) : (
              NO_VALUE
            ),
          },
        ]
      : []),
  ];

  return (
    <Box sx={GRID_SX}>
      {cells.map((cell) => (
        <Box key={cell.key} sx={CELL_SX}>
          <Box sx={LABEL_SX}>{cell.label}</Box>
          <Box sx={VALUE_SX}>{cell.value}</Box>
        </Box>
      ))}
    </Box>
  );
};
