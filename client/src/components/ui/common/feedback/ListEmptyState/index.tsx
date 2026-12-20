import SearchOutlined from "@mui/icons-material/SearchOutlined";
import type React from "react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import type { ListEmptyStateProps } from "@/components/ui/common/feedback/types";

export const ListEmptyState: React.FC<ListEmptyStateProps> = ({
  filtered,
  emptyIcon,
  emptyTitle,
  emptySubtitle,
  filteredSubtitle,
}) => {
  const { t } = useTranslation();

  return filtered ? (
    <EmptyState
      icon={SearchOutlined}
      title={t("common.no_results")}
      subtitle={filteredSubtitle}
    />
  ) : (
    <EmptyState icon={emptyIcon} title={emptyTitle} subtitle={emptySubtitle} />
  );
};
