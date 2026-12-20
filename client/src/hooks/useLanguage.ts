import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { STORAGE_KEYS } from "@/constants/storage";
import type { Language } from "@/enums";
import { writeStorage } from "@/helpers/storage";

export function useLanguage() {
  const { i18n } = useTranslation();

  const setLanguage = useCallback(
    (language: Language) => {
      writeStorage(STORAGE_KEYS.LANGUAGE, language);
      void i18n.changeLanguage(language);
    },
    [i18n],
  );

  return { culture: i18n.language as Language, setLanguage };
}
