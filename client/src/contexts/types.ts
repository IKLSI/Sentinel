import type { AuthUser } from "@/domains/auth/types";
import type {
  Language,
  SnackbarActionKind,
  SnackbarSeverity,
  Theme,
} from "@/enums";

export interface SnackbarAction {
  label: string;
  onClick: () => void;
  kind?: SnackbarActionKind;
  onExpire?: () => void;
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
  closeSnackbar: () => void;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser) => void;
  refreshUser: () => void;
}

export type Translations = Record<string, string>;

export type Translate = (
  key: string,
  vars?: Record<string, string | number>,
) => string;

export interface I18nContextValue {
  t: Translate;
  ready: boolean;
  culture: Language;
  setLanguage: (lang: Language) => void;
}

export type CachedTranslations = { raw: string; translations: Translations };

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
