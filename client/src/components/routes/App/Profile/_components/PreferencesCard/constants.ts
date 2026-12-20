import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import { Language, Theme } from "@/enums";

export const LANGUAGE_OPTIONS = [
  {
    code: Language.Fr,
    labelKey: "profile.language.fr",
    bg: "linear-gradient(150deg,var(--flag-1) 55%,var(--flag-2) 100%)",
  },
  {
    code: Language.En,
    labelKey: "profile.language.en",
    bg: "linear-gradient(150deg,var(--flag-1) 45%,var(--flag-3) 100%)",
  },
] as const;

export const THEME_PREVIEW = {
  [Theme.Light]: {
    background: "linear-gradient(150deg,#fff 55%,var(--preview-lt-bg) 100%)",
    bars: [
      { width: "60%", color: "var(--preview-lt-bar1)" },
      { width: "80%", color: "var(--preview-lt-bar2)" },
      { width: "40%", color: "var(--preview-lt-accent)" },
    ],
    footerBackground: "var(--preview-lt-bg)",
    Icon: LightModeOutlined,
    iconColor: "var(--preview-lt-text-soft)",
    labelColor: "var(--preview-lt-text-strong)",
    labelKey: "profile.theme.light",
  },
  [Theme.Dark]: {
    background:
      "linear-gradient(150deg,var(--preview-dk-surface) 55%,var(--preview-dk-surface2) 100%)",
    bars: [
      { width: "60%", color: "var(--preview-dk-bar1)" },
      { width: "80%", color: "var(--preview-dk-bar2)" },
      { width: "40%", color: "var(--preview-dk-accent)" },
    ],
    footerBackground: "var(--preview-dk-bg)",
    Icon: DarkModeOutlined,
    iconColor: "var(--preview-dk-text-soft)",
    labelColor: "var(--preview-dk-text-strong)",
    labelKey: "profile.theme.dark",
  },
} as const;

export const PICKER_LABEL_SX = {
  fontSize: "12px",
  fontWeight: 600,
  color: "var(--text)",
  mb: "8px",
} as const;

export const OPTIONS_ROW_SX = { display: "flex", gap: "8px" } as const;
