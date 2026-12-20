import ExpandMore from "@mui/icons-material/ExpandMore";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DEPENDENCY_PREVIEW_SIZE } from "@/components/features/Deployments/constants";
import { DependencyRowView } from "@/components/features/Deployments/DependenciesPanel/_components/DependencyRowView";
import { SubHeading } from "@/components/features/Deployments/DependenciesPanel/_components/SubHeading";
import { needsAttention } from "@/components/features/Deployments/DependenciesPanel/helpers";
import type { Props } from "@/components/features/Deployments/DependenciesPanel/types";
import {
  dependencyGroups,
  dependencyListRows,
} from "@/components/features/Deployments/helpers";
import { SectionCard } from "@/components/features/Deployments/SectionCard";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";

export const DependenciesPanel: React.FC<Props> = ({ comparison }) => {
  const { t } = useTranslation();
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
