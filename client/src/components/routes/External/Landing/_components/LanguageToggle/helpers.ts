import { OPTIONS } from "@/components/routes/External/Landing/_components/LanguageToggle/constants";
import type { Language } from "@/enums";

export const other = (code: Language) =>
  OPTIONS.find((option) => option.code !== code)?.code ?? code;
