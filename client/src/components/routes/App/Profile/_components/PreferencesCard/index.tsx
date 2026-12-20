import TranslateOutlined from "@mui/icons-material/TranslateOutlined";
import Box from "@mui/material/Box";
import type React from "react";
import { useTranslation } from "react-i18next";
import { LanguageFlag } from "@/components/routes/App/Profile/_components/LanguageFlag";
import {
  LANGUAGE_OPTIONS,
  OPTIONS_ROW_SX,
  PICKER_LABEL_SX,
  THEME_PREVIEW,
} from "@/components/routes/App/Profile/_components/PreferencesCard/constants";
import { PreviewOptionCard } from "@/components/routes/App/Profile/_components/PreviewOptionCard";
import { PROFILE_CARD_SX } from "@/components/routes/App/Profile/constants";
import { Card } from "@/components/ui/common/Card";
import { useTheme } from "@/contexts/ThemeContext";
import { useUpdatePreferencesMutation } from "@/domains/users/mutations";
import { type Language, Theme } from "@/enums";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/hooks/useLanguage";

export const PreferencesCard: React.FC = () => {
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t } = useTranslation();
  const { culture, setLanguage } = useLanguage();

  const updatePrefs = useUpdatePreferencesMutation();

  const handleThemeToggle = (mode: Theme) => {
    if (theme === mode) return;
    toggleTheme();
  };

  const handleLanguageChange = (lang: Language) => {
    if (culture === lang || !user) return;
    setLanguage(lang);
    setUser({ ...user, language: lang });
    updatePrefs.mutate({ data: { language: lang } });
  };

  return (
    <Card title={t("profile.section.preferences")} sx={PROFILE_CARD_SX}>
      <Box
        sx={{
          px: "16px",
          py: "12px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
        }}
      >
        <Box>
          <Box sx={PICKER_LABEL_SX}>{t("profile.field.language")}</Box>
          <Box sx={OPTIONS_ROW_SX}>
            {LANGUAGE_OPTIONS.map(({ code, labelKey, bg }) => (
              <PreviewOptionCard
                key={code}
                selected={culture === code}
                onClick={() => handleLanguageChange(code)}
                previewSx={{
                  height: 40,
                  background: bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                preview={<LanguageFlag language={code} />}
                footerBackground="var(--s2)"
                icon={
                  <TranslateOutlined
                    sx={{ fontSize: 8, color: "var(--muted)" }}
                  />
                }
                label={t(labelKey)}
                labelColor="var(--muted)"
              />
            ))}
          </Box>
        </Box>

        <Box>
          <Box sx={PICKER_LABEL_SX}>{t("profile.field.appearance")}</Box>
          <Box sx={OPTIONS_ROW_SX}>
            {([Theme.Light, Theme.Dark] as const).map((mode) => {
              const preview = THEME_PREVIEW[mode];
              return (
                <PreviewOptionCard
                  key={mode}
                  selected={theme === mode}
                  onClick={() => handleThemeToggle(mode)}
                  previewSx={{
                    height: 40,
                    background: preview.background,
                    p: "6px 8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "3px",
                  }}
                  preview={preview.bars.map((bar) => (
                    <Box
                      key={bar.width}
                      sx={{
                        height: 3,
                        width: bar.width,
                        borderRadius: "var(--r-xs)",
                        background: bar.color,
                      }}
                    />
                  ))}
                  footerBackground={preview.footerBackground}
                  icon={
                    <preview.Icon
                      sx={{ fontSize: 8, color: preview.iconColor }}
                    />
                  }
                  label={t(preview.labelKey)}
                  labelColor={preview.labelColor}
                />
              );
            })}
          </Box>
        </Box>
      </Box>
    </Card>
  );
};
