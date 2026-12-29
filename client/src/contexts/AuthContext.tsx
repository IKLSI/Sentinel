import { useQueryClient } from "@tanstack/react-query";
import type React from "react";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { refreshSession } from "@/configs/apiClient";
import {
  endSession,
  hasPersistedSession,
  markSessionExpired,
  startSession,
} from "@/configs/session";
import type { AuthContextValue } from "@/contexts/types";
import {
  useLoginMutation,
  useLogoutMutation,
  useMeMutation,
} from "@/domains/auth/mutations";
import type { AuthUser } from "@/domains/auth/types";
import { Language } from "@/enums";
import { isUnauthorizedError } from "@/helpers/apiError";
import { useLanguage } from "@/hooks/useLanguage";

const SUPPORTED_LANGUAGES: string[] = Object.values(Language);

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  loading: true,
  restoreFailed: false,
  retryRestore: () => {},
  login: async () => {
    throw new Error();
  },
  logout: async () => {},
  setUser: () => {},
  refreshUser: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const { setLanguage } = useLanguage();
  const queryClient = useQueryClient();
  const meMutation = useMeMutation();
  const loginMutation = useLoginMutation();
  const logoutMutation = useLogoutMutation();
  const runMe = meMutation.mutate;
  const fetchMe = meMutation.mutateAsync;
  const runLogin = loginMutation.mutateAsync;
  const runLogout = logoutMutation.mutateAsync;

  const applyUser = useCallback(
    (profile: AuthUser) => {
      setUser(profile);
      if (SUPPORTED_LANGUAGES.includes(profile.language))
        setLanguage(profile.language as Language);
    },
    [setLanguage],
  );

  const restoreSession = useCallback(() => {
    if (!hasPersistedSession()) {
      setLoading(false);
      return;
    }

    setRestoreFailed(false);
    refreshSession(null)
      .then(({ user: renewedUser }) => renewedUser ?? fetchMe({}))
      .then(applyUser)
      .then(() => setLoading(false))
      .catch((error: unknown) => {
        if (!isUnauthorizedError(error)) {
          setRestoreFailed(true);
          return;
        }
        markSessionExpired();
        endSession();
        setLoading(false);
      });
  }, [fetchMe, applyUser]);

  useEffect(() => restoreSession(), [restoreSession]);

  const refreshUser = useCallback(
    () => runMe({}, { onSuccess: applyUser }),
    [runMe, applyUser],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await runLogin({ data: { email, password } });
      startSession(response.accessToken ?? "");
      applyUser(response.user);
      return response.user;
    },
    [runLogin, applyUser],
  );

  const logout = useCallback(async () => {
    try {
      await runLogout({});
    } finally {
      endSession();
      queryClient.clear();
      setUser(null);
    }
  }, [runLogout, queryClient]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      loading,
      restoreFailed,
      retryRestore: restoreSession,
      login,
      logout,
      setUser,
      refreshUser,
    }),
    [user, loading, restoreFailed, restoreSession, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
