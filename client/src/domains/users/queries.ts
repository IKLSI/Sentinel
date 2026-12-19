import { keepPreviousData } from "@tanstack/react-query";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { useGetQuery } from "@/domains/helpers";
import {
  mySessionsQueryKey,
  userOptionsQueryKey,
  usersQueryKey,
} from "@/domains/users/constants";
import type {
  UserPagedResult,
  UserOption,
  UserSession,
  UsersFilters,
} from "@/domains/users/types";

export const useUsersQuery = (filters: UsersFilters = {}) =>
  useGetQuery<UserPagedResult>(
    ROUTES_API.api.users.__path,
    {},
    {
      queryKey: usersQueryKey(filters),
      placeholderData: keepPreviousData,
    },
    filters,
  );

export const useMySessionsQuery = () =>
  useGetQuery<UserSession[]>(
    ROUTES_API.api.users.me.sessions.__path,
    {},
    { queryKey: mySessionsQueryKey },
  );

export const useUserOptionsQuery = (enabled = true) =>
  useGetQuery<UserOption[]>(
    ROUTES_API.api.users.options.__path,
    {},
    {
      queryKey: userOptionsQueryKey,
      enabled,
    },
  );
