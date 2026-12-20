import { Language } from "@/enums";

export const OPTIONS = [
  {
    code: Language.Fr,
    shortCode: "FR",
    nameKey: "landing.footer.language_fr",
  },
  {
    code: Language.En,
    shortCode: "EN",
    nameKey: "landing.footer.language_en",
  },
] as const;
