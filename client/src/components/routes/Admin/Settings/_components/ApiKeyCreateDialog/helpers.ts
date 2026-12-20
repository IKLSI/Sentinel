import {
  API_KEY_DEFAULT_LIFETIME_DAYS,
  API_KEY_MAX_LIFETIME_DAYS,
} from "@/components/routes/Admin/Settings/_components/ApiKeyCreateDialog/constants";
import { isoDateInDays } from "@/formatters/date";

export const minExpirationDate = (): string => isoDateInDays(1);

export const maxExpirationDate = (): string =>
  isoDateInDays(API_KEY_MAX_LIFETIME_DAYS - 1);

export const defaultExpirationDate = (): string =>
  isoDateInDays(API_KEY_DEFAULT_LIFETIME_DAYS);
