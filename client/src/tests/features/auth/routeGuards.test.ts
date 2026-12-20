import { describe, expect, it } from "vitest";
import {
  evaluateAdminGuard,
  evaluateAuthGuard,
  evaluateGuestGuard,
} from "@/components/features/Auth/routeGuards";
import { UserRole } from "@/enums";

describe("evaluateAuthGuard", () => {
  it("returns loading while auth is loading", () => {
    expect(
      evaluateAuthGuard({ isAuthenticated: false, loading: true }),
    ).toEqual({ status: "loading" });
  });

  it("redirects to /login when not authenticated", () => {
    expect(
      evaluateAuthGuard({ isAuthenticated: false, loading: false }),
    ).toEqual({ status: "redirect", to: "/login" });
  });

  it("returns ok when authenticated", () => {
    expect(
      evaluateAuthGuard({ isAuthenticated: true, loading: false }),
    ).toEqual({ status: "ok" });
  });
});

describe("evaluateAdminGuard", () => {
  it("returns loading while auth is loading, regardless of role", () => {
    expect(evaluateAdminGuard({ loading: true, role: null })).toEqual({
      status: "loading",
    });
  });

  it("redirects to /dashboard when role is not Admin", () => {
    expect(
      evaluateAdminGuard({ loading: false, role: UserRole.Developer }),
    ).toEqual({ status: "redirect", to: "/dashboard" });
  });

  it("returns ok when role is Admin", () => {
    expect(
      evaluateAdminGuard({ loading: false, role: UserRole.Admin }),
    ).toEqual({ status: "ok" });
  });
});

describe("evaluateGuestGuard", () => {
  it("returns loading while auth is loading", () => {
    expect(
      evaluateGuestGuard({ isAuthenticated: true, loading: true }),
    ).toEqual({ status: "loading" });
  });

  it("redirects to /dashboard when already authenticated", () => {
    expect(
      evaluateGuestGuard({ isAuthenticated: true, loading: false }),
    ).toEqual({ status: "redirect", to: "/dashboard" });
  });

  it("returns ok when not authenticated", () => {
    expect(
      evaluateGuestGuard({ isAuthenticated: false, loading: false }),
    ).toEqual({ status: "ok" });
  });
});
