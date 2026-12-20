import EastOutlined from "@mui/icons-material/EastOutlined";
import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type React from "react";
import { useTranslation } from "react-i18next";
import { DependencyChangeKind } from "@/components/features/Deployments/constants";
import {
  CELL_SX,
  VERSION_SX,
} from "@/components/features/Deployments/DependenciesPanel/_components/DependencyRowView/constants";
import type { Props } from "@/components/features/Deployments/DependenciesPanel/_components/DependencyRowView/types";
import { rowStatus } from "@/components/features/Deployments/DependenciesPanel/helpers";
import { AppTooltip } from "@/components/ui/common/AppTooltip";
import { NO_VALUE } from "@/constants/display";
import { ecosystemLabel } from "@/constants/ecosystems";
import { pluralKey } from "@/helpers/plural";

export const DependencyRowView: React.FC<Props> = ({ row, showEcosystem }) => {
  const { t } = useTranslation();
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
