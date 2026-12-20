import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useEffect } from "react";
import {
  useDeploymentComparisonQuery,
  useDeploymentRefsQuery,
} from "@/domains/deployments/queries";

const routeApi = getRouteApi("/_authenticated/projects/$id");

export const useDeploymentSelection = (projectId: string) => {
  const search = routeApi.useSearch();
  const navigate = routeApi.useNavigate();
  const refsQuery = useDeploymentRefsQuery(projectId);
  const comparisonQuery = useDeploymentComparisonQuery(
    projectId,
    search.base,
    search.head,
  );
  const refs = refsQuery.data;

  useEffect(() => {
    if (search.base || search.head || !refs?.available) return;
    const { suggestedBase, suggestedHead } = refs;
    if (!suggestedBase || !suggestedHead || suggestedBase === suggestedHead)
      return;
    navigate({
      search: (previous) => ({
        ...previous,
        base: suggestedBase,
        head: suggestedHead,
      }),
      replace: true,
    });
  }, [refs, search.base, search.head, navigate]);

  const compare = useCallback(
    (base: string, head: string) =>
      navigate({
        search: (previous) => ({ ...previous, base, head }),
        replace: true,
      }),
    [navigate],
  );

  return {
    base: search.base,
    head: search.head,
    refsQuery,
    comparisonQuery,
    compare,
  };
};
