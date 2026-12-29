import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { ROUTES_API } from "@/configs/api-routes.gen";
import { API_BASE_URL } from "@/configs/env";
import {
  endSession,
  getAccessToken,
  markSessionExpired,
  startSession,
  subjectOf,
} from "@/configs/session";
import { bearerToken, CONTENT_TYPES, HTTP_HEADERS } from "@/constants/http";
import { ROUTES } from "@/constants/routes";
import type { AuthUser, LoginResponse } from "@/domains/auth/types";
import { isUnauthorizedError } from "@/helpers/apiError";

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: { [HTTP_HEADERS.CONTENT_TYPE]: CONTENT_TYPES.JSON },
  withCredentials: true,
  paramsSerializer: { indexes: null },
});

const API_ORIGIN = new URL(
  API_BASE_URL || window.location.origin,
  window.location.origin,
).origin;

const targetsApiOrigin = (config: InternalAxiosRequestConfig): boolean =>
  new URL(config.url ?? "", config.baseURL || window.location.origin).origin ===
  API_ORIGIN;

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token && config.headers && targetsApiOrigin(config))
    config.headers.Authorization = bearerToken(token);
  return config;
});

const TOKEN_REFRESH_LOCK = "sentinel:access-token-refresh";

type RenewedSession = { accessToken: string; user?: AuthUser };

let refreshInFlight: Promise<RenewedSession> | null = null;

const requestNewSession = async (): Promise<RenewedSession> => {
  const response = await axios.post<LoginResponse>(
    `${API_BASE_URL}${ROUTES_API.api.auth.refresh.__path}`,
    {},
    { withCredentials: true },
  );
  const { accessToken, user } = response.data;
  const previousToken = getAccessToken();
  startSession(accessToken);
  if (previousToken && subjectOf(previousToken) !== subjectOf(accessToken))
    window.location.reload();
  return { accessToken, user };
};

const refreshUnlessAlreadyRenewed = (
  staleToken: string | null,
): Promise<RenewedSession> => {
  const current = getAccessToken();
  return current && current !== staleToken
    ? Promise.resolve({ accessToken: current })
    : requestNewSession();
};

export const refreshSession = (
  staleToken: string | null,
): Promise<RenewedSession> => {
  refreshInFlight ??= (
    navigator.locks
      ? navigator.locks.request(TOKEN_REFRESH_LOCK, () =>
          refreshUnlessAlreadyRenewed(staleToken),
        )
      : refreshUnlessAlreadyRenewed(staleToken)
  ).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
};

export const refreshAccessToken = (
  staleToken: string | null,
): Promise<string> =>
  refreshSession(staleToken).then(({ accessToken }) => accessToken);

const tokenOf = (authorization: unknown): string | null =>
  typeof authorization === "string"
    ? authorization.replace(/^Bearer /, "")
    : null;

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config;
    const sentToken = tokenOf(originalRequest?.headers?.Authorization);

    if (
      error.response?.status === 401 &&
      sentToken !== null &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const accessToken = await refreshAccessToken(sentToken);
        originalRequest.headers.Authorization = bearerToken(accessToken);
      } catch (refreshError) {
        if (!isUnauthorizedError(refreshError))
          return Promise.reject(refreshError);
        markSessionExpired();
        endSession();
        window.location.href = ROUTES.LOGIN;
        return Promise.reject(refreshError);
      }

      return apiClient(originalRequest);
    }

    return Promise.reject(error);
  },
);

export default apiClient;
