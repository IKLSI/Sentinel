import type React from "react";
import { createContext, lazy, Suspense, useContext } from "react";
import { ErrorBoundary } from "@/components/ui/common/feedback/ErrorBoundary";
import type { SnackbarContextValue } from "@/contexts/types";
import { useSnackbarState } from "@/hooks/useSnackbarState";

const SnackbarViewport = lazy(() =>
  import("@/components/layout/SnackbarViewport").then((module) => ({
    default: module.SnackbarViewport,
  })),
);

const SnackbarContext = createContext<SnackbarContextValue>({
  popSnackbar: () => {},
  closeSnackbar: async () => {},
});

export const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { snackbar, actions, runAction } = useSnackbarState();

  return (
    <SnackbarContext.Provider value={actions}>
      {children}
      <ErrorBoundary fallback={null}>
        <Suspense fallback={null}>
          <SnackbarViewport
            snackbar={snackbar}
            closeSnackbar={actions.closeSnackbar}
            runAction={runAction}
          />
        </Suspense>
      </ErrorBoundary>
    </SnackbarContext.Provider>
  );
};

export function useSnackbar() {
  return useContext(SnackbarContext);
}
