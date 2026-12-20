import type { SvgIconComponent } from "@mui/icons-material";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import type React from "react";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { useT } from "@/contexts/I18nContext";

interface Props {
  filtered: boolean;
  emptyIcon: SvgIconComponent;
  emptyTitle: string;
  emptySubtitle: string;
  filteredSubtitle: string;
}

export const ListEmptyState: React.FC<Props> = ({
  filtered,
  emptyIcon,
  emptyTitle,
  emptySubtitle,
  filteredSubtitle,
}) => {
  const t = useT();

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
