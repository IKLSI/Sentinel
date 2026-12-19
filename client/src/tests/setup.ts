import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import apiClient from "@/configs/apiClient";

vi.mock("@/configs/bundledTranslations", () => ({
  loadBundledTranslations: vi.fn(() => Promise.resolve(null)),
}));

apiClient.defaults.adapter = (config) =>
  Promise.reject(
    new Error(
      `Unmocked HTTP call: ${config.method?.toUpperCase()} ${config.url}. ` +
        "Mock @/configs/apiClient in the related test.",
    ),
  );

afterEach(() => {
  cleanup();
  localStorage.clear();
});
