import {
  type QueryKey,
  queryOptions,
  type UseMutationResult,
  type UseQueryResult,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import type { AxiosRequestConfig } from "axios";
import apiClient from "@/configs/apiClient";
import { queryClient } from "@/configs/queryClient";
import type {
  FilterPaginationAndSortType,
  HttpMethod,
  MutationFunctionVariables,
  MutationWrapperOptions,
  QueryWrapperOptions,
} from "@/domains/types";
import { buildUrl, type UrlParams } from "@/helpers/url";

async function apiRequest<TResponse>(
  method: HttpMethod,
  url: string,
  config: AxiosRequestConfig = {},
): Promise<TResponse> {
  const response = await apiClient.request<TResponse>({
    method,
    url,
    ...config,
  });
  return response.data;
}

export const SURVIVES_PAGE_LEAVE: AxiosRequestConfig = {
  adapter: "fetch",
  fetchOptions: { keepalive: true },
};

export function invalidateKeys(keys: QueryKey[] = []): void {
  for (const queryKey of keys) queryClient.invalidateQueries({ queryKey });
}

const getQueryFn =
  <TResponse>(
    urlTemplate: string,
    params: UrlParams,
    filtersPaginationAndSort?: FilterPaginationAndSortType,
  ) =>
  ({ signal }: { signal: AbortSignal }) =>
    apiRequest<TResponse>("GET", buildUrl(urlTemplate, params), {
      params: filtersPaginationAndSort,
      signal,
    });

export const getQueryOptions = <TResponse>(
  urlTemplate: string,
  queryKey: QueryKey,
  params: UrlParams = {},
  filtersPaginationAndSort?: FilterPaginationAndSortType,
) =>
  queryOptions<TResponse, Error, TResponse, QueryKey>({
    queryKey,
    queryFn: getQueryFn<TResponse>(
      urlTemplate,
      params,
      filtersPaginationAndSort,
    ),
  });

export function useMutationWrapper<
  TResponse,
  TResult = TResponse,
  TVariables extends MutationFunctionVariables = MutationFunctionVariables,
>(
  method: HttpMethod,
  urlTemplate: string,
  options: MutationWrapperOptions<TResponse, TResult, TVariables> = {},
): UseMutationResult<TResult, Error, TVariables> {
  const { mapResponse, axiosOptions, ...mutationOptions } = options;

  return useMutation<TResult, Error, TVariables>({
    mutationFn: async (variables) => {
      const { data, ...params } = variables ?? ({} as TVariables);
      const response = await apiRequest<TResponse>(
        method,
        buildUrl(urlTemplate, params),
        { ...axiosOptions, data },
      );
      return mapResponse ? mapResponse(response) : (response as never);
    },
    ...mutationOptions,
  });
}

export function useGetQuery<TResponse, TResult = TResponse>(
  urlTemplate: string,
  params: UrlParams = {},
  options: QueryWrapperOptions<TResponse, TResult> = {},
  filtersPaginationAndSort: FilterPaginationAndSortType = {},
): UseQueryResult<TResult> {
  const { queryKey, ...queryOptions } = options;

  return useQuery<TResponse, Error, TResult, QueryKey>({
    queryKey: queryKey ?? [urlTemplate, params, filtersPaginationAndSort],
    queryFn: getQueryFn<TResponse>(
      urlTemplate,
      params,
      filtersPaginationAndSort,
    ),
    ...queryOptions,
  });
}

const createMutationHook =
  (method: Exclude<HttpMethod, "GET">) =>
  <
    TResponse,
    TResult = TResponse,
    TVariables extends MutationFunctionVariables = MutationFunctionVariables,
  >(
    urlTemplate: string,
    options?: MutationWrapperOptions<TResponse, TResult, TVariables>,
  ) =>
    useMutationWrapper<TResponse, TResult, TVariables>(
      method,
      urlTemplate,
      options,
    );

export const usePostMutation = createMutationHook("POST");
export const usePutMutation = createMutationHook("PUT");
export const usePatchMutation = createMutationHook("PATCH");
export const useDeleteMutation = createMutationHook("DELETE");
