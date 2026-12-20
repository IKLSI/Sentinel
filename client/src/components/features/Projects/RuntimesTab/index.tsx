import StorageOutlined from "@mui/icons-material/StorageOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { EMPTY_STATE_SX } from "@/components/features/Projects/constants";
import { RuntimeCard } from "@/components/features/Projects/RuntimesTab/_components/RuntimeCard";
import { gridSx } from "@/components/features/Projects/RuntimesTab/constants";
import { sortByDeadline } from "@/components/features/Projects/RuntimesTab/helpers";
import type { Props } from "@/components/features/Projects/RuntimesTab/types";
import { EmptyState } from "@/components/ui/common/feedback/EmptyState";
import { useLanguage } from "@/hooks/useLanguage";

export const RuntimesTab: React.FC<Props> = ({ runtimes }) => {
  const { t } = useTranslation();
  const { culture } = useLanguage();
  const sortedRuntimes = useMemo(() => sortByDeadline(runtimes), [runtimes]);

  if (runtimes.length === 0) {
    return (
      <EmptyState
        icon={StorageOutlined}
        title={t("tech_health.empty.no_runtimes_title")}
        subtitle={t("tech_health.empty.no_runtimes_subtitle")}
        sx={EMPTY_STATE_SX}
      />
    );
  }

  return (
    <Box sx={gridSx}>
      {sortedRuntimes.map((runtime) => (
        <RuntimeCard key={runtime.id} runtime={runtime} locale={culture} />
      ))}
    </Box>
  );
};
