import type React from "react";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import { COLUMN_HEAD_SX } from "@/components/ui/common/table/columnHeadSx";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import DeleteOutlineOutlined from "@mui/icons-material/DeleteOutlineOutlined";
import { RowActions } from "@/components/ui/common/table/RowActions";
import { LoadingStatus } from "@/components/ui/common/feedback/LoadingStatus";
import { LoadingTableBody } from "@/components/ui/common/table/LoadingTableBody";
import {
  type SortableHeadColumn,
  SortableHeadRow,
} from "@/components/ui/common/table/SortableHeadRow";
import type { SkeletonCell } from "@/components/ui/common/table/TableSkeletonRows";
import { useI18n } from "@/contexts/I18nContext";
import type { SortState } from "@/hooks/useSortState";
import { ApiKeySortField, SortDirection } from "@/enums";
import type { ApiKey } from "@/domains/apiKeys/types";
import { formatDate as fmtDate } from "@/formatters/date";

interface Props {
  keys: ApiKey[];
  sort: SortState<ApiKeySortField>;
  onSort: (col: ApiKeySortField) => void;
  onRevoke: (apiKey: ApiKey) => void;
  loading?: boolean;
}

const ACTIONS_COLUMN_KEY = "actions";

type ApiKeyColumnKey = ApiKeySortField | typeof ACTIONS_COLUMN_KEY;

const isSortableColumn = (key: ApiKeyColumnKey): key is ApiKeySortField =>
  key !== ACTIONS_COLUMN_KEY;

const SKELETON_CELLS: readonly SkeletonCell[] = [
  "text",
  "chip",
  "text",
  "text",
  "text",
  "text",
  "empty",
];

export const ApiKeyTable: React.FC<Props> = ({
  keys,
  sort,
  onSort,
  onRevoke,
  loading = false,
}) => {
  const { t, culture } = useI18n();

  const renderExpiry = (apiKey: ApiKey) => {
    if (!apiKey.expiresAt)
      return (
        <Box component="span" sx={{ color: "var(--muted)" }}>
          {t("settings.api_keys.no_expiry")}
        </Box>
      );
    const expired = new Date(apiKey.expiresAt).getTime() < Date.now();
    return (
      <Box
        component="span"
        sx={{
          color: expired ? "var(--red)" : "var(--text-secondary)",
          fontWeight: expired ? 600 : 400,
        }}
      >
        {fmtDate(apiKey.expiresAt, culture)}
      </Box>
    );
  };

  const columns: SortableHeadColumn<ApiKeyColumnKey>[] = [
    {
      key: ApiKeySortField.Name,
      label: t("settings.api_keys.col_name"),
      width: "auto",
      sortable: true,
    },
    {
      key: ApiKeySortField.Prefix,
      label: t("settings.api_keys.col_prefix"),
      width: "130px",
      sortable: true,
    },
    {
      key: ApiKeySortField.CreatedBy,
      label: t("settings.api_keys.col_created_by"),
      width: "160px",
      sortable: true,
    },
    {
      key: ApiKeySortField.Created,
      label: t("settings.api_keys.col_created"),
      width: "120px",
      sortable: true,
    },
    {
      key: ApiKeySortField.Expires,
      label: t("settings.api_keys.col_expires"),
      width: "120px",
      sortable: true,
    },
    {
      key: ApiKeySortField.LastUsed,
      label: t("settings.api_keys.col_last_used"),
      width: "200px",
      sortable: true,
    },
    { key: ACTIONS_COLUMN_KEY, label: "", width: "48px" },
  ];

  const handleSort = (key: ApiKeyColumnKey) => {
    if (isSortableColumn(key)) onSort(key);
  };

  return (
    <Box
      sx={{
        position: "relative",
        flex: 1,
        overflow: loading ? "hidden" : "auto",
      }}
    >
      <Table sx={{ fontSize: "12px" }}>
        <TableHead sx={COLUMN_HEAD_SX}>
          <SortableHeadRow
            columns={columns}
            sortKey={sort.col}
            ascending={sort.dir === SortDirection.Asc}
            onSort={handleSort}
          />
        </TableHead>
        <LoadingTableBody
          loading={loading}
          skeletonCells={SKELETON_CELLS}
          skeletonRows={4}
        >
          {keys.map((apiKey) => (
            <TableRow key={apiKey.id} hover>
              <TableCell sx={{ fontWeight: 500, color: "var(--text)" }}>
                {apiKey.name}
              </TableCell>
              <TableCell>
                <Box
                  component="span"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    px: "7px",
                    height: "20px",
                    borderRadius: "var(--r-xs, 5px)",
                    background: "var(--s3)",
                    border: "1px solid var(--border)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "11px",
                    color: "var(--text-secondary)",
                  }}
                >
                  {apiKey.prefix}…
                </Box>
              </TableCell>
              <TableCell sx={{ color: "var(--text-secondary)" }}>
                {apiKey.createdByName}
              </TableCell>
              <TableCell sx={{ color: "var(--text-secondary)" }}>
                {fmtDate(apiKey.createdAt, culture)}
              </TableCell>
              <TableCell>{renderExpiry(apiKey)}</TableCell>
              <TableCell
                sx={{
                  color: apiKey.lastUsedAt
                    ? "var(--text-secondary)"
                    : "var(--muted)",
                  fontSize: "11px",
                }}
              >
                {apiKey.lastUsedAt
                  ? fmtDate(apiKey.lastUsedAt, culture)
                  : t("settings.api_keys.never_used")}
              </TableCell>
              <TableCell align="right">
                <RowActions
                  actions={[
                    {
                      icon: <DeleteOutlineOutlined sx={{ fontSize: 15 }} />,
                      label: t("settings.api_keys.revoke"),
                      onClick: () => onRevoke(apiKey),
                      color: "red",
                    },
                  ]}
                />
              </TableCell>
            </TableRow>
          ))}
        </LoadingTableBody>
      </Table>
      {loading && <LoadingStatus label={t("settings.api_keys.loading")} />}
    </Box>
  );
};
