import type React from "react";
import type { AuthContext } from "@/contexts/AuthContext";

export const ANONYMOUS_VISITOR: React.ContextType<typeof AuthContext> = {
  user: null,
  isAuthenticated: false,
  loading: false,
  restoreFailed: false,
  retryRestore: () => {},
  login: () => Promise.reject(new Error("Connexion indisponible dans la démo")),
  logout: () => Promise.resolve(),
  setUser: () => {},
  refreshUser: () => {},
};
