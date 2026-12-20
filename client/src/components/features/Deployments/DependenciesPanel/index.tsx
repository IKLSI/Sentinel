import EastOutlined from "@mui/icons-material/EastOutlined";
import ExpandMore from "@mui/icons-material/ExpandMore";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type React from "react";
import { useState } from "react";
import {
  DEPENDENCY_PREVIEW_SIZE,
  DependencyChangeKind,
} from "@/components/features/Deployments/constants";
import {
  dependencyGroups,
  dependencyListRows,
} from "@/components/features/Deployments/helpers";
import { SectionCard } from "@/components/features/Deployments/SectionCard";
import type { DependencyListRow } from "@/components/features/Deployments/types";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { NO_VALUE } from "@/constants/display";
import { ecosystemLabel } from "@/constants/ecosystems";
import { useT } from "@/contexts/I18nContext";
import type { ReleaseComparison } from "@/domains/deployments/types";
import { pluralKey } from "@/helpers/plural";

interface Props {
  comparison: ReleaseComparison;
}

const VERSION_SX = {
  fontFamily: "var(--font-mono)",
  fontSize: "12px",
  whiteSpace: "nowrap",
} as const;

const CELL_SX = { py: "9px", borderBottomColor: "var(--border)" } as const;

const rowStatus = (row: DependencyListRow) => {
  if (row.vulnerabilities.length > 0) return { key: null, tone: "var(--red)" };
  if (row.change === DependencyChangeKind.Added)
    return { key: "Added", tone: "var(--green)" };
  if (row.change === DependencyChangeKind.Removed)
    return { key: "Removed", tone: "var(--muted2)" };
  if (row.change === DependencyChangeKind.Downgraded)
    return { key: "Downgraded", tone: "var(--orange)" };
  if (row.isMajor) return { key: "major", tone: "var(--orange)" };
  return null;
};

const needsAttention = (row: DependencyListRow) => {
  const status = rowStatus(row);
  return (
    status !== null &&
    (status.key === null ||
      status.key === "major" ||
      status.key === "Downgraded")
  );
};

const DependencyRowView: React.FC<{
  row: DependencyListRow;
  showEcosystem: boolean;
}> = ({ row, showEcosystem }) => {
  const t = useT();
  const removed = row.change === DependencyChangeKind.Removed;
  const added = row.change === DependencyChangeKind.Added;
  const tone = rowStatus(row)?.tone;
  const risky = tone === "var(--red)" || tone === "var(--orange)";
  const groupLabel = row.ecosystem
    ? ecosystemLabel(row.ecosystem)
    : t("deployments.dependencies.group.runtimes");

  return (
    <TableRow hover>
      <TableCell sx={{ ...CELL_SX, pl: "20px" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Box
            sx={{
              minWidth: 0,
              display: "flex",
              alignItems: "baseline",
              gap: "8px",
            }}
          >
            <Box
              sx={{
                fontSize: "13px",
                fontWeight: 600,
                overflowWrap: "anywhere",
                color: removed ? "var(--muted2)" : "var(--text)",
              }}
            >
              {row.name}
            </Box>
            {showEcosystem && (
              <Box sx={{ fontSize: "11px", color: "var(--muted)" }}>
                {groupLabel}
              </Box>
            )}
          </Box>
        </Box>
      </TableCell>
      <TableCell align="right" sx={{ ...CELL_SX, pr: "20px" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "8px",
          }}
        >
          {!added && (
            <Box
              component="span"
              sx={{
                ...VERSION_SX,
                color: "var(--muted)",
              }}
            >
              {row.baseVersion ?? NO_VALUE}
            </Box>
          )}
          {!added && !removed && (
            <EastOutlined
              aria-hidden
              sx={{ fontSize: 13, color: "var(--border2)" }}
            />
          )}
          {!removed && (
            <AppTooltip
              title={
                row.vulnerabilities.length > 0
                  ? `${t(pluralKey("deployments.dependencies.introduced", row.vulnerabilities.length), { count: row.vulnerabilities.length })} : ${row.vulnerabilities.join(", ")}`
                  : ""
              }
            >
              <Box
                component="span"
                tabIndex={row.vulnerabilities.length > 0 ? 0 : undefined}
                sx={{
                  ...VERSION_SX,
                  fontWeight: 700,
                  color: risky ? tone : "var(--text)",
                }}
              >
                {row.headVersion ?? NO_VALUE}
              </Box>
            </AppTooltip>
          )}
        </Box>
      </TableCell>
    </TableRow>
  );
};

const SubHeading: React.FC<{
  label: string;
  count: number;
  open: boolean;
  onToggle: () => void;
}> = ({ label, count, open, onToggle }) => (
  <TableRow>
    <TableCell colSpan={2} sx={{ p: 0, background: "var(--s2)" }}>
      <ButtonBase
        onClick={onToggle}
        aria-expanded={open}
        sx={{
          width: "100%",
          justifyContent: "flex-start",
          gap: "6px",
          px: "20px",
          py: "8px",
          fontSize: "12px",
          fontWeight: 600,
          color: "var(--muted2)",
        }}
      >
        <ExpandMore
          aria-hidden
          sx={{
            fontSize: 18,
            transform: open ? "none" : "rotate(-90deg)",
            transition: "transform 0.15s",
          }}
        />
        {label}
        <Box component="span" sx={{ color: "var(--muted)" }}>
          {count}
        </Box>
      </ButtonBase>
    </TableCell>
  </TableRow>
);

export const DependenciesPanel: React.FC<Props> = ({ comparison }) => {
  const t = useT();
  const groups = dependencyGroups(comparison);
  const [showAll, setShowAll] = useState(false);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggle = (key: string) =>
    setClosed((current) => ({ ...current, [key]: !current[key] }));
  const rows = dependencyListRows(groups);
  const hidden = rows.length - DEPENDENCY_PREVIEW_SIZE;
  const visible =
    showAll || hidden <= 0 ? rows : rows.slice(0, DEPENDENCY_PREVIEW_SIZE);
  const attention = visible.filter(needsAttention);
  const others = visible.filter((row) => !needsAttention(row));
  const split = attention.length > 0 && others.length > 0;
  const showEcosystem = groups.length > 1;

  return (
    <SectionCard
      title={t("deployments.dependencies.title")}
      count={rows.length}
    >
      {groups.length === 0 ? (
        <EmptyState
          icon={Inventory2Outlined}
          title={t("deployments.dependencies.empty_title")}
          subtitle={t("deployments.dependencies.empty_subtitle")}
        />
      ) : (
        <>
          <Table size="small">
            <TableBody>
              {split && (
                <SubHeading
                  label={t("deployments.dependencies.section.attention")}
                  count={attention.length}
                  open={!closed.attention}
                  onToggle={() => toggle("attention")}
                />
              )}
              {(!split || !closed.attention) &&
                attention.map((row) => (
                  <DependencyRowView
                    key={row.id}
                    row={row}
                    showEcosystem={showEcosystem}
                  />
                ))}
              {split && (
                <SubHeading
                  label={t("deployments.dependencies.section.others")}
                  count={others.length}
                  open={!closed.others}
                  onToggle={() => toggle("others")}
                />
              )}
              {(!split || !closed.others) &&
                others.map((row) => (
                  <DependencyRowView
                    key={row.id}
                    row={row}
                    showEcosystem={showEcosystem}
                  />
                ))}
            </TableBody>
          </Table>
          {hidden > 0 && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                py: "8px",
                borderTop: "1px solid var(--border)",
              }}
            >
              <Button
                variant="text"
                color="inherit"
                size="small"
                endIcon={
                  <ExpandMore
                    sx={{ transform: showAll ? "rotate(180deg)" : "none" }}
                  />
                }
                onClick={() => setShowAll((current) => !current)}
              >
                {t(
                  showAll
                    ? "deployments.dependencies.group.less"
                    : "deployments.dependencies.group.more",
                  { count: hidden },
                )}
              </Button>
            </Box>
          )}
        </>
      )}
    </SectionCard>
  );
};
