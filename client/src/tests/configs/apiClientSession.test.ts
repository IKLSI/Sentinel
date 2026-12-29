import axios, { type InternalAxiosRequestConfig } from "axios";
import { afterEach, describe, expect, it, vi } from "vitest";
import apiClient from "@/configs/apiClient";
import {
  clearExpiredSession,
  endSession,
  hasPersistedSession,
  startSession,
} from "@/configs/session";

const requestWithExpiredToken = () =>
  apiClient.get("/api/tickets", {
    adapter: (config: InternalAxiosRequestConfig) =>
      Promise.reject({ config, response: { status: 401 } }),
  });

describe("apiClient session renewal", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    endSession();
    clearExpiredSession();
  });

  it.each([
    ["the API is unavailable", { response: { status: 503 } }],
    ["another tab renewed it", { response: { status: 409 } }],
    ["the network is down", new Error("Network Error")],
  ])("keeps the session when %s", async (_case, refreshError) => {
    startSession("expired");
    vi.spyOn(axios, "post").mockRejectedValue(refreshError);

    await expect(requestWithExpiredToken()).rejects.toBe(refreshError);

    expect(hasPersistedSession()).toBe(true);
  });

  it("ends the session when the refresh token is refused", async () => {
    startSession("expired");
    vi.spyOn(axios, "post").mockRejectedValue({ response: { status: 401 } });

    await expect(requestWithExpiredToken()).rejects.toBeDefined();

    expect(hasPersistedSession()).toBe(false);
  });
});
