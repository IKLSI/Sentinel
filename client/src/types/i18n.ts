type TranslationVars = Record<string, string | number>;

export type Translate = {
  (key: string): string;
  (key: string, vars: TranslationVars): string;
};

export type Translations = Record<string, string>;

export type CachedTranslations = { raw: string; translations: Translations };
