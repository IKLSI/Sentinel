import Box from "@mui/material/Box";
import Skeleton from "@mui/material/Skeleton";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import type React from "react";
import { useTranslation } from "react-i18next";
import { PROJECT_COLUMNS } from "@/components/routes/App/Projects/constants";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { SortableTh } from "@/components/ui/common/table/SortableTh";
import { TableSkeletonRows } from "@/components/ui/common/table/TableSkeletonRows";
import type { SkeletonCell } from "@/components/ui/common/table/types";
import { PANEL_SX } from "@/helpers/cardSx";

const SKELETON_CELLS: readonly SkeletonCell[] = [
  "title",
  "count",
  "count",
  "count",
  "count",
  "empty",
];

const SECTIONS = [
  { id: "first", rows: 3 },
  { id: "second", rows: 2 },
];

export const ProjectsSkeleton: React.FC = () => {
  const { t } = useTranslation();

  return (
    <LoadingRegion label={t("projects.loading")}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {SECTIONS.map(({ id, rows }) => (
          <Box
            key={id}
            sx={{
              ...PANEL_SX,
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                p: "11px 14px",
                background: "var(--s2)",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <Skeleton variant="circular" width={34} height={34} />
              <Box
                sx={{ display: "flex", flexDirection: "column", gap: "6px" }}
              >
                <Skeleton variant="rounded" width={120} height={13} />
                <Skeleton variant="rounded" width={180} height={10} />
              </Box>
            </Box>
            <Table sx={{ tableLayout: "fixed" }}>
              <Box component="colgroup">
                {PROJECT_COLUMNS.map(({ id: column, width }) => (
                  <Box key={column} component="col" sx={{ width }} />
                ))}
              </Box>
              <TableHead>
                <TableRow>
                  {PROJECT_COLUMNS.map(({ id, labelKey, align }) => (
                    <SortableTh key={id} align={align}>
                      {labelKey && t(labelKey)}
                    </SortableTh>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                <TableSkeletonRows
                  cells={SKELETON_CELLS}
                  rows={rows}
                  size="small"
                />
              </TableBody>
            </Table>
          </Box>
        ))}
      </Box>
    </LoadingRegion>
  );
};
