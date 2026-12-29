import { expiredSessionReturnTo } from "@/configs/session";
import { ROUTES } from "@/constants/routes";

const WITHOUT_RETURN: string[] = [ROUTES.HOME, ROUTES.LOGIN];

export const postLoginTarget = (): string => {
  const returnTo = expiredSessionReturnTo();
  const pathname = returnTo?.split("?")[0] ?? ROUTES.HOME;

  return returnTo && !WITHOUT_RETURN.includes(pathname)
    ? returnTo
    : ROUTES.DASHBOARD;
};
