import { QueryClient } from "@tanstack/react-query";

export const createOfflineQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { enabled: false, retry: false },
      mutations: { retry: false },
    },
  });
