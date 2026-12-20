import type { BackendModule } from "i18next";
import { ROUTES_API } from "@/configs/api-routes.gen";
import apiClient from "@/configs/apiClient";
import { loadBundledTranslations } from "@/configs/bundledTranslations";
import { STORAGE_KEYS } from "@/constants/storage";
import type { Language } from "@/enums";
import { readStorage, writeStorage } from "@/helpers/storage";
import { buildUrl } from "@/helpers/url";
import type { CachedTranslations, Translations } from "@/types/i18n";

const loadedTranslations = new Map<Language, Translations>();

const translationsStorageKey = (language: Language) =>
  `${STORAGE_KEYS.TRANSLATIONS}:${language}`;

const cachedTranslations = new Map<Language, CachedTranslations | null>();

function parseTranslations(raw: string | null): CachedTranslations | null {
  if (!raw) return null;
  try {
    return { raw, translations: JSON.parse(raw) as Translations };
  } catch {
    return null;
  }
}

function readCachedTranslations(language: Language): CachedTranslations | null {
  if (!cachedTranslations.has(language))
    cachedTranslations.set(
      language,
      parseTranslations(readStorage(translationsStorageKey(language))),
    );
  return cachedTranslations.get(language) ?? null;
}

const pendingTranslations = new Map<Language, Promise<Translations>>();

function fetchTranslations(
  language: Language,
  cached: CachedTranslations | null,
): Promise<Translations> {
  const pending = pendingTranslations.get(language);
  if (pending) return pending;
  const request = requestTranslations(language, cached).finally(() =>
    pendingTranslations.delete(language),
  );
  pendingTranslations.set(language, request);
  return request;
}

async function requestTranslations(
  language: Language,
  cached: CachedTranslations | null,
): Promise<Translations> {
  const response = await apiClient.get<string>(
    buildUrl(ROUTES_API.api.locales[":culture"].__path, {
      culture: language,
    }),
    { responseType: "text" },
  );
  const fresh =
    cached?.raw === response.data ? cached : parseTranslations(response.data);
  if (!fresh) throw new Error();
  if (fresh !== cached) {
    writeStorage(translationsStorageKey(language), fresh.raw);
    cachedTranslations.set(language, fresh);
  }
  loadedTranslations.set(language, fresh.translations);
  return fresh.translations;
}

export const createTranslationsBackend = (
  onRefresh: (language: Language, translations: Translations) => void,
): BackendModule => ({
  type: "backend",
  callbackApi: true,
  init: () => {},
  read: (lng, _namespace, callback) => {
    const language = lng as Language;
    const loaded = loadedTranslations.get(language);
    if (loaded) {
      callback(null, loaded);
      return;
    }
    let current: Translations | null = null;
    const deliver = (translations: Translations) => {
      if (translations === current) return;
      if (current === null) callback(null, translations);
      else onRefresh(language, translations);
      current = translations;
    };
    const cached = readCachedTranslations(language);
    if (cached) deliver(cached.translations);
    else
      void loadBundledTranslations(language).then((bundled) => {
        if (bundled && current === null) deliver(bundled);
      });
    fetchTranslations(language, cached)
      .then(deliver)
      .catch(async () => {
        const bundled = await loadBundledTranslations(language);
        if (current === null) deliver(bundled ?? {});
      });
  },
});
