import type { Language } from "@/enums";

const BUNDLED_LOCALES_DIRECTORY = "../../../server/src/API/Resources/Locales";

const bundledTranslations = import.meta.glob<Record<string, string>>(
  "../../../server/src/API/Resources/Locales/*.json",
  { import: "default" },
);

export function loadBundledTranslations(
  language: Language,
): Promise<Record<string, string> | null> {
  const load =
    bundledTranslations[`${BUNDLED_LOCALES_DIRECTORY}/${language}.json`];
  return load ? load().catch(() => null) : Promise.resolve(null);
}
