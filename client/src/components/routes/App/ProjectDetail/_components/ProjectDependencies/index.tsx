import type React from "react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { DependenciesTab } from "@/components/features/Projects/DependenciesTab";
import type { Props } from "@/components/routes/App/ProjectDetail/_components/ProjectDependencies/types";
import { ListSkeleton } from "@/components/ui/common/feedback/ListSkeleton";
import { LoadingRegion } from "@/components/ui/common/feedback/LoadingRegion";
import { useDependenciesWithoutVulnerabilitiesQuery } from "@/domains/projects/queries";
import { useQueryErrorSnackbar } from "@/hooks/useQueryErrorSnackbar";

export const ProjectDependencies: React.FC<Props> = ({
  projectId,
  vulnerableDependencies,
}) => {
  const { t } = useTranslation();
  const { data: otherDependencies, isError } =
    useDependenciesWithoutVulnerabilitiesQuery(projectId);
  const dependencies = useMemo(() => {
    if (!otherDependencies) return undefined;
    const vulnerableIds = new Set(vulnerableDependencies.map(({ id }) => id));
    return [
      ...vulnerableDependencies,
      ...otherDependencies.filter(({ id }) => !vulnerableIds.has(id)),
    ];
  }, [vulnerableDependencies, otherDependencies]);

  useQueryErrorSnackbar(isError, "tech_health.error.load_failed");

  if (!dependencies)
    return (
      <LoadingRegion label={t("tech_health.dependencies.loading")}>
        <ListSkeleton rows={8} />
      </LoadingRegion>
    );

  return <DependenciesTab dependencies={dependencies} />;
};
