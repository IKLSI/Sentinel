import type React from "react";
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CheckRounded from "@mui/icons-material/CheckRounded";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import NotesOutlined from "@mui/icons-material/NotesOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { useT } from "@/contexts/I18nContext";
import type { ReleaseComparison } from "@/domains/deployments/types";
import { SectionCard } from "@/features/deployments/components/SectionCard";
import { NOTE_CATEGORY_STYLES } from "@/features/deployments/constants";
import {
  notesByCategory,
  releaseNotesHtml,
  releaseNotesText,
} from "@/features/deployments/helpers";
import { useCopyText } from "@/features/deployments/hooks";
import { iconPop, REDUCED_MOTION } from "@/styles/keyframes";

const COPIED_DURATION_MS = 1800;

interface Props {
  comparison: ReleaseComparison;
}

export const ReleaseNotesPanel: React.FC<Props> = ({ comparison }) => {
  const t = useT();
  const copyText = useCopyText();
  const groups = notesByCategory(comparison);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPIED_DURATION_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <SectionCard
      title={t("deployments.notes.title")}
      action={
        groups.length > 0 && (
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {comparison.summary.historyTruncated && (
              <AppTooltip
                title={t("deployments.checks.gap.historyTruncated.detail")}
              >
                <WarningAmberOutlined
                  tabIndex={0}
                  aria-label={t(
                    "deployments.checks.gap.historyTruncated.title",
                  )}
                  sx={{ fontSize: 16, color: "var(--orange)" }}
                />
              </AppTooltip>
            )}
            <Button
              size="small"
              color="inherit"
              startIcon={
                copied ? (
                  <CheckRounded
                    sx={{
                      fontSize: 14,
                      animation: `${iconPop} 0.35s ease-out`,
                      [REDUCED_MOTION]: { animation: "none" },
                    }}
                  />
                ) : (
                  <ContentCopyOutlined sx={{ fontSize: 14 }} />
                )
              }
              onClick={async () => {
                const done = await copyText(
                  releaseNotesText(groups, comparison.headReference, t),
                  releaseNotesHtml(groups, comparison.headReference, t),
                );
                if (done) setCopied(true);
              }}
              sx={{
                mr: "-8px",
                transition: "color 0.2s",
                ...(copied && { color: "var(--green)" }),
              }}
            >
              {t(
                copied
                  ? "deployments.notes.copy_done"
                  : "deployments.notes.copy",
              )}
            </Button>
          </Box>
        )
      }
    >
      {groups.length === 0 ? (
        <EmptyState icon={NotesOutlined} title={t("deployments.notes.empty")} />
      ) : (
        <Box
          component="article"
          sx={{
            px: "20px",
            pt: 0,
            pb: "18px",
            "& > section:first-of-type": { mt: "12px" },
          }}
        >
          {groups.map((group) => {
            const tone =
              NOTE_CATEGORY_STYLES[group.category]?.tone ?? "var(--muted2)";

            return (
              <Box component="section" key={group.category} sx={{ mt: "18px" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Box
                    component="h4"
                    sx={{ m: 0, fontSize: "13.5px", fontWeight: 700 }}
                  >
                    {t(`deployments.notes.category.${group.category}`)}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      px: "7px",
                      borderRadius: "999px",
                      fontSize: "11px",
                      fontWeight: 700,
                      lineHeight: "18px",
                      color: tone,
                      background: `color-mix(in srgb, ${tone} 12%, transparent)`,
                    }}
                  >
                    {group.titles.length}
                  </Box>
                </Box>
                <Box
                  component="ul"
                  sx={{
                    m: 0,
                    mt: "6px",
                    pl: "18px",
                    fontSize: "13px",
                    lineHeight: 1.5,
                    "& li": {
                      py: "2px",
                      "&::marker": { color: "var(--muted)" },
                    },
                  }}
                >
                  {group.titles.map((title) => (
                    <li key={title}>{title}</li>
                  ))}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </SectionCard>
  );
};
