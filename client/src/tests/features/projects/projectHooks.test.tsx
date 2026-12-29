import { QueryClientProvider } from "@tanstack/react-query";
import type { InternalAxiosRequestConfig } from "axios";
import type { ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  useDeleteProjectDialog,
  useScanFeedback,
} from "@/components/routes/App/Projects/hooks";
import apiClient from "@/configs/apiClient";
import { createI18n } from "@/configs/i18n";
import { queryClient } from "@/configs/queryClient";
import { SnackbarProvider } from "@/contexts/SnackbarContext";
import { restoreDeleted } from "@/domains/pendingDeletions";
import { useProjectsQuery } from "@/domains/projects/queries";
import type { ProjectSummary } from "@/domains/projects/types";
import { Language } from "@/enums";
import { act, renderHook, screen, waitFor } from "@/tests/test-utils";

const PROJECT = {
  id: "project-1",
  name: "Sentinel",
  lastScanAt: null,
} as ProjectSummary;

const API_URL = "http://localhost:3000";
const initialAdapter = apiClient.defaults.adapter;
const initialBaseUrl = apiClient.defaults.baseURL;
const i18n = createI18n(Language.Fr);

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <I18nextProvider i18n={i18n}>
      <SnackbarProvider>{children}</SnackbarProvider>
    </I18nextProvider>
  </QueryClientProvider>
);

const answer = (config: InternalAxiosRequestConfig, data: unknown) => ({
  data,
  status: 200,
  statusText: "OK",
  headers: {},
  config,
});

beforeEach(() => {
  apiClient.defaults.baseURL = API_URL;
  apiClient.defaults.adapter = async (config) =>
    answer(config, config.method === "get" ? [PROJECT] : null);
});

afterEach(() => {
  apiClient.defaults.adapter = initialAdapter;
  apiClient.defaults.baseURL = initialBaseUrl;
  vi.unstubAllGlobals();
  restoreDeleted(PROJECT.id);
  queryClient.clear();
});

describe("useDeleteProjectDialog", () => {
  const renderDeletion = async () => {
    const sendDelete = vi.fn(
      async (_request: Request) => new Response(null, { status: 204 }),
    );
    vi.stubGlobal("fetch", sendDelete);
    const { result } = renderHook(
      () => ({ dialog: useDeleteProjectDialog(), query: useProjectsQuery() }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.query.data).toHaveLength(1));
    act(() => result.current.dialog.setTarget(PROJECT));
    act(() => result.current.dialog.confirm());
    return { result, sendDelete };
  };

  it("keeps the project hidden when the list is fetched again", async () => {
    const { result, sendDelete } = await renderDeletion();

    await act(async () => {
      await result.current.query.refetch();
    });

    expect(result.current.query.data).toEqual([]);
    expect(sendDelete).not.toHaveBeenCalled();
  });

  it("shows the project again when the deletion is undone", async () => {
    const { result, sendDelete } = await renderDeletion();

    const undo = await screen.findByRole("button", { name: "common.undo" });
    act(() => undo.click());

    expect(result.current.query.data).toHaveLength(1);
    expect(sendDelete).not.toHaveBeenCalled();
  });

  it("sends the deletion with keepalive when the page is left", async () => {
    const { sendDelete } = await renderDeletion();

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    await waitFor(() => expect(sendDelete).toHaveBeenCalledTimes(1));
    const [request] = sendDelete.mock.calls[0];
    expect(request.method).toBe("DELETE");
    expect(request.url).toContain(PROJECT.id);
    expect(request.keepalive).toBe(true);
  });

  it("shows the project again when the deletion fails", async () => {
    const { result, sendDelete } = await renderDeletion();
    sendDelete.mockResolvedValue(new Response(null, { status: 500 }));

    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });

    await waitFor(() => expect(result.current.query.data).toHaveLength(1));
  });
});

describe("useScanFeedback", () => {
  it("stops tracking once the scan is accepted, without waiting for its result", async () => {
    const projects = [PROJECT];
    const { result } = renderHook(() => useScanFeedback(projects), { wrapper });

    act(() => result.current.startScan(PROJECT.id));
    expect(result.current.startingIds.has(PROJECT.id)).toBe(true);

    await waitFor(() =>
      expect(result.current.startingIds.has(PROJECT.id)).toBe(false),
    );
  });
});
