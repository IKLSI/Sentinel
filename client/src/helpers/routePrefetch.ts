import type { FetchQueryOptions, QueryKey } from "@tanstack/react-query";
import { queryClient } from "@/configs/queryClient";
import type { RouterContext } from "@/configs/routerContext";

export function prefetchIfAuthenticated<
  TQueryFnData,
  TError,
  TData,
  TQueryKey extends QueryKey,
>(
  context: RouterContext,
  options: FetchQueryOptions<TQueryFnData, TError, TData, TQueryKey>,
): boolean {
  if (!context.auth.isAuthenticated) return false;
  void queryClient.prefetchQuery(options);
  return true;
}
