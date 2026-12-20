import FolderOutlined from "@mui/icons-material/FolderOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { REPO_ROW_ESTIMATED_HEIGHT_PX } from "@/components/routes/App/Projects/_components/RepoList/constants";
import type { Props } from "@/components/routes/App/Projects/_components/RepoList/types";
import { RepoRow } from "@/components/routes/App/Projects/_components/RepoRow";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { ListSkeleton } from "@/components/ui/common/feedback/ListSkeleton";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { SUBTLE_SCROLLBAR_SX } from "@/constants/display";
import { useVirtualRows } from "@/hooks/useVirtualRows";

export const RepoList: React.FC<Props> = ({
  loading,
  error,
  hasRepos,
  visible,
  selected,
  onToggle,
  emptyTitle,
  emptySubtitle,
}) => {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);
  const emptyContent = hasRepos
    ? ({
        icon: SearchOutlined,
        title: t("common.no_results"),
        subtitle: t("projects.sync_modal.no_results"),
      } as const)
    : ({
        icon: FolderOutlined,
        title: emptyTitle,
        subtitle: emptySubtitle,
      } as const);

  const virtualRows = useVirtualRows({
    count: visible.length,
    getScrollElement: () => listRef.current,
    estimateSize: REPO_ROW_ESTIMATED_HEIGHT_PX,
  });

  return (
    <Box
      ref={listRef}
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        px: "12px",
        pb: "8px",
        ...SUBTLE_SCROLLBAR_SX,
      }}
    >
      {loading ? (
        <LoadingRegion
          label={t("projects.sync_modal.loading")}
          sx={{ py: "12px" }}
        >
          <ListSkeleton rows={5} rowHeight={48} />
        </LoadingRegion>
      ) : error ? (
        <Box
          sx={{
            py: "40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <Box
            sx={{
              fontSize: "13px",
              color: "var(--red)",
              fontWeight: 500,
              textAlign: "center",
            }}
          >
            {t("projects.import_modal.error")}
          </Box>
        </Box>
      ) : visible.length === 0 ? (
        <EmptyState
          {...emptyContent}
          sx={{ p: { xs: "40px 20px", md: "72px 24px" } }}
        />
      ) : (
        <Box
          sx={{
            paddingTop: `${virtualRows.paddingTop}px`,
            paddingBottom: `${virtualRows.paddingBottom}px`,
          }}
        >
          {virtualRows.items.map((item) => {
            const repo = visible[item.index];
            return (
              <Box
                key={repo.url}
                data-index={item.index}
                ref={virtualRows.virtualizer.measureElement}
                sx={{ pb: "2px" }}
              >
                <RepoRow
                  repo={repo}
                  isSelected={selected.has(repo.url)}
                  onToggle={onToggle}
                />
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
