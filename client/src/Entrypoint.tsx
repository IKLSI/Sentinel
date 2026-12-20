import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type React from "react";
import { I18nextProvider } from "react-i18next";
import { ErrorBoundary } from "@/components/ui/common/feedback/ErrorBoundary";
import { createI18n, detectInitialLanguage } from "@/configs/i18n";
import { queryClient } from "@/configs/queryClient";
import { router } from "@/configs/router";
import { AuthProvider } from "@/contexts/AuthContext";
import { SnackbarProvider } from "@/contexts/SnackbarContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import type { UserRole } from "@/enums";
import { useAuth } from "@/hooks/useAuth";

const i18n = createI18n(detectInitialLanguage());

const RouterWithAuthContext: React.FC = () => {
  const { isAuthenticated, loading, user } = useAuth();
  return (
    <ErrorBoundary>
      <RouterProvider
        router={router}
        context={{
          auth: {
            isAuthenticated,
            loading,
            role: (user?.role as UserRole) ?? null,
          },
        }}
      />
    </ErrorBoundary>
  );
};

export const Entrypoint: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <ThemeProvider>
          <SnackbarProvider>
            <RouterWithAuthContext />
          </SnackbarProvider>
        </ThemeProvider>
      </AuthProvider>
    </I18nextProvider>
  </QueryClientProvider>
);
