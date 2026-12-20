import type React from "react";
import { createContext, lazy, Suspense, useContext } from "react";
import type { SnackbarContextValue } from "@/contexts/types";
import { useSnackbarState } from "@/hooks/useSnackbarState";

const SnackbarViewport = lazy(() =>
  import("@/components/layout/SnackbarViewport").then((module) => ({
    default: module.SnackbarViewport,
  })),
);

const SnackbarContext = createContext<SnackbarContextValue>({
  popSnackbar: () => {},
  closeSnackbar: () => {},
});

export const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { snackbar, actions, runAction } = useSnackbarState();

  return (
    <SnackbarContext.Provider value={actions}>
      {children}
      <Suspense fallback={null}>
        <SnackbarViewport
          snackbar={snackbar}
          closeSnackbar={actions.closeSnackbar}
          runAction={runAction}
        />
      </Suspense>
    </SnackbarContext.Provider>
  );
};

export function useSnackbar() {
  return useContext(SnackbarContext);
}
