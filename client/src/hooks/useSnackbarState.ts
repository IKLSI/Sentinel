import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  SnackbarAction,
  SnackbarContextValue,
  SnackbarState,
} from "@/contexts/types";
import { SnackbarSeverity } from "@/enums";

export function useSnackbarState(): {
  snackbar: SnackbarState;
  actions: SnackbarContextValue;
  runAction: () => void;
} {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    id: 0,
    open: false,
    message: "",
    severity: SnackbarSeverity.Info,
  });
  const pendingExpireRef = useRef<(() => void) | null>(null);

  const flushPendingExpire = useCallback(() => {
    const expire = pendingExpireRef.current;
    pendingExpireRef.current = null;
    expire?.();
  }, []);

  useEffect(() => {
    window.addEventListener("pagehide", flushPendingExpire);
    return () => window.removeEventListener("pagehide", flushPendingExpire);
  }, [flushPendingExpire]);

  const popSnackbar = useCallback(
    (
      message: string,
      severity: SnackbarSeverity = SnackbarSeverity.Info,
      action?: SnackbarAction,
    ) => {
      flushPendingExpire();
      pendingExpireRef.current = action?.onExpire ?? null;
      setSnackbar((previous) => ({
        id: previous.id + 1,
        open: true,
        message,
        severity,
        action,
      }));
    },
    [flushPendingExpire],
  );

  const closeSnackbar = useCallback(() => {
    flushPendingExpire();
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, [flushPendingExpire]);

  const runAction = useCallback(() => {
    pendingExpireRef.current = null;
    setSnackbar((prev) => ({ ...prev, open: false }));
    snackbar.action?.onClick();
  }, [snackbar.action]);

  const actions = useMemo(
    () => ({ popSnackbar, closeSnackbar }),
    [popSnackbar, closeSnackbar],
  );

  return { snackbar, actions, runAction };
}
