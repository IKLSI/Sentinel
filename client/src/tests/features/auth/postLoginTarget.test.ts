import { afterEach, describe, expect, it } from "vitest";
import { postLoginTarget } from "@/components/features/Auth/postLoginTarget";
import { clearExpiredSession, markSessionExpired } from "@/configs/session";
import { ROUTES } from "@/constants/routes";

describe("postLoginTarget", () => {
  afterEach(() => {
    clearExpiredSession();
    window.history.replaceState({}, "", "/");
  });

  it("returns to the page where the session expired", () => {
    window.history.replaceState({}, "", "/projects/1?tab=deployments");
    markSessionExpired();

    expect(postLoginTarget()).toBe("/projects/1?tab=deployments");
  });

  it.each([ROUTES.HOME, `${ROUTES.HOME}?from=mail`, ROUTES.LOGIN])(
    "opens the dashboard when the session expired on %s",
    (path) => {
      window.history.replaceState({}, "", path);
      markSessionExpired();

      expect(postLoginTarget()).toBe(ROUTES.DASHBOARD);
    },
  );

  it("opens the dashboard without an expired session", () => {
    expect(postLoginTarget()).toBe(ROUTES.DASHBOARD);
  });
});
