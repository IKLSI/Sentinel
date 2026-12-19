import type React from "react";
import { lazy, Suspense } from "react";
import { ToastContext, useToastState } from "@/hooks/useToast";

const ToastViewport = lazy(() =>
  import("@/components/layout/ToastViewport").then((module) => ({
    default: module.ToastViewport,
  })),
);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { toast, actions, runAction } = useToastState();

  return (
    <ToastContext.Provider value={actions}>
      {children}
      <Suspense fallback={null}>
        <ToastViewport
          toast={toast}
          closeToast={actions.closeToast}
          runAction={runAction}
        />
      </Suspense>
    </ToastContext.Provider>
  );
};
