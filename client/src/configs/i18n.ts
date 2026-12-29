import i18next, { type i18n } from "i18next";
import { initReactI18next } from "react-i18next";
import { createTranslationsBackend } from "@/configs/translationsBackend";
import { STORAGE_KEYS } from "@/constants/storage";
import { Language } from "@/enums";
import { readStoredValue } from "@/helpers/storage";

const TRANSLATION_NAMESPACE = "translation";

function detectBrowserLanguage(): Language {
  const preferred = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const tag of preferred) {
    const base = tag.toLowerCase().split("-")[0];
    if (base === "fr") return Language.Fr;
    if (base === "en") return Language.En;
  }
  return Language.Fr;
}

export const detectInitialLanguage = (): Language =>
  readStoredValue(STORAGE_KEYS.LANGUAGE, Language) ?? detectBrowserLanguage();

export function createI18n(language: Language): i18n {
  const instance = i18next.createInstance();
  instance.on("languageChanged", (activeLanguage) => {
    document.documentElement.lang = activeLanguage;
  });
  void instance
    .use(
      createTranslationsBackend((refreshedLanguage, translations) =>
        instance.addResourceBundle(
          refreshedLanguage,
          TRANSLATION_NAMESPACE,
          translations,
          true,
          true,
        ),
      ),
    )
    .use(initReactI18next)
    .init({
      lng: language,
      fallbackLng: false,
      supportedLngs: Object.values(Language),
      load: "currentOnly",
      ns: [TRANSLATION_NAMESPACE],
      defaultNS: TRANSLATION_NAMESPACE,
      keySeparator: false,
      nsSeparator: false,
      returnEmptyString: true,
      interpolation: {
        escapeValue: false,
        prefix: "{",
        suffix: "}",
      },
      missingInterpolationHandler: (_text, match) => match[0],
      react: {
        useSuspense: false,
        bindI18nStore: "added",
      },
    });
  return instance;
}
