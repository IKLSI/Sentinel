import Box from "@mui/material/Box";
import type React from "react";
import { VERDICT_STYLES } from "@/components/features/Deployments/constants";
import {
  releaseCheckSteps,
  releaseVerdict,
} from "@/components/features/Deployments/helpers";
import { useT } from "@/contexts/I18nContext";
import type { ReleaseComparison } from "@/domains/deployments/types";
import { pluralKey } from "@/helpers/plural";
import { tint } from "@/helpers/tint";

interface Props {
  comparison: ReleaseComparison;
}

export const ReleaseSummary: React.FC<Props> = ({ comparison }) => {
  const t = useT();
  const verdict = releaseVerdict(releaseCheckSteps(comparison, t));
  const { Icon, tone } = VERDICT_STYLES[verdict.level];

  const stats = [
    { key: "commits", value: comparison.commits.length },
    { key: "dependencies", value: comparison.dependencies.length },
    { key: "migrations", value: comparison.migrations.length },
    { key: "configuration", value: comparison.configuration.length },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "12px 28px",
        px: "20px",
        py: "12px",
        borderTop: "1px solid var(--border)",
        background: "var(--s2)",
      }}
    >
      <Box
        role="status"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: "7px",
          px: "12px",
          py: "5px",
          borderRadius: "999px",
          color: tone,
          background: tint(tone, 11),
          border: `1px solid ${tint(tone, 28)}`,
        }}
      >
        <Icon sx={{ fontSize: 16 }} />
        <Box component="span" sx={{ fontSize: "13px", fontWeight: 700 }}>
          {t(
            verdict.level === "Clear"
              ? "deployments.verdict.Clear"
              : pluralKey(
                  `deployments.verdict.${verdict.level}`,
                  verdict.count,
                ),
            { count: verdict.count },
          )}
        </Box>
      </Box>
      <Box
        sx={{
          ml: { sm: "auto" },
          display: "flex",
          flexWrap: "wrap",
          gap: "6px 24px",
        }}
      >
        {stats.map((stat) => (
          <Box
            key={stat.key}
            sx={{ display: "flex", alignItems: "baseline", gap: "6px" }}
          >
            <Box
              component="span"
              sx={{
                fontSize: "15px",
                fontWeight: 700,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {stat.value}
            </Box>
            <Box
              component="span"
              sx={{ fontSize: "12.5px", color: "var(--muted)" }}
            >
              {t(`deployments.stats.${stat.key}`)}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
