import axios from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SessionPending } from "@/components/features/Auth/SessionPending";
import {
  clearExpiredSession,
  endSession,
  hasPersistedSession,
} from "@/configs/session";
import { STORAGE_KEYS } from "@/constants/storage";
import { Language } from "@/enums";
import { useAuth } from "@/hooks/useAuth";
import { render, screen, waitFor } from "@/tests/test-utils";

const Probe = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <SessionPending />;
  return <p>{isAuthenticated ? "signed in" : "signed out"}</p>;
};

describe("AuthProvider session restore", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    endSession();
    clearExpiredSession();
  });

  it("offers to retry while the API is unreachable, then restores the session", async () => {
    localStorage.setItem(STORAGE_KEYS.SESSION_ACTIVE, "true");
    const refresh = vi
      .spyOn(axios, "post")
      .mockRejectedValue(new Error("Network Error"));

    const { user } = render(<Probe />);
    const retry = await screen.findByRole("button", { name: "common.retry" });
    expect(hasPersistedSession()).toBe(true);

    refresh.mockResolvedValue({
      data: {
        accessToken: "renewed",
        user: { id: "user-1", language: Language.Fr },
      },
    });
    await user.click(retry);

    expect(await screen.findByText("signed in")).toBeInTheDocument();
  });

  it("signs out when the refresh token is refused", async () => {
    localStorage.setItem(STORAGE_KEYS.SESSION_ACTIVE, "true");
    vi.spyOn(axios, "post").mockRejectedValue({ response: { status: 401 } });

    render(<Probe />);

    expect(await screen.findByText("signed out")).toBeInTheDocument();
    await waitFor(() => expect(hasPersistedSession()).toBe(false));
  });
});
