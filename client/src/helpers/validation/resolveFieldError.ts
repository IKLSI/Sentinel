import type { FieldError } from "react-hook-form";
import type { Translate } from "@/types/i18n";

export function resolveFieldError(
  error: FieldError | undefined,
  t: Translate,
): string | undefined {
  return error?.message ? t(error.message) : undefined;
}
