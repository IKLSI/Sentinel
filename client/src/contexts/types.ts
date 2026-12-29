import type { AuthUser } from "@/domains/auth/types";
import type { SnackbarActionKind, SnackbarSeverity, Theme } from "@/enums";

export interface SnackbarAction {
  label: string;
  onClick: () => void;
  kind?: SnackbarActionKind;
  onExpire?: () => Promise<void>;
}

export interface SnackbarState {
  id: number;
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
  action?: SnackbarAction;
}

export interface SnackbarContextValue {
  popSnackbar: (
    message: string,
    severity?: SnackbarSeverity,
    action?: SnackbarAction,
  ) => void;
  closeSnackbar: () => Promise<void>;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  restoreFailed: boolean;
  retryRestore: () => void;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser) => void;
  refreshUser: () => void;
}

export interface SidebarContextValue {
  isOpen: boolean;
  isMobile: boolean;
  isCollapsed: boolean;
  toggle: () => void;
  close: () => void;
  toggleCollapse: () => void;
}

export interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}
