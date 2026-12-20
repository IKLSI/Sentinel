import type { UseMutationResult } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useUndoSnackbar } from "@/hooks/useUndoSnackbar";

interface DeferredDeletion<T> {
  hide: (target: T) => void;
  restore: () => void;
}

export function useDeleteDialog<T extends { id: string }>(
  mutation: UseMutationResult<void, Error, { id: string }>,
  errorKey: string,
  successMessage: (target: T) => string,
  deferred?: DeferredDeletion<T>,
) {
  const { popSnackbar } = useSnackbar();
  const popUndoSnackbar = useUndoSnackbar();
  const onError = useApiErrorSnackbar(errorKey);
  const [target, setTarget] = useState<T | null>(null);

  const closeDialog = useCallback(() => setTarget(null), []);

  const confirm = () => {
    if (!target) return;
    const deleted = target;
    if (deferred) {
      setTarget(null);
      deferred.hide(deleted);
      popUndoSnackbar(successMessage(deleted), deferred.restore, {
        onExpire: () =>
          mutation.mutateAsync({ id: deleted.id }).catch((err) => {
            deferred.restore();
            onError(err);
          }),
      });
      return;
    }
    mutation.mutate(
      { id: deleted.id },
      {
        onSuccess: () => {
          setTarget(null);
          popSnackbar(successMessage(deleted), "success");
        },
        onError,
      },
    );
  };

  return {
    target,
    setTarget,
    closeDialog,
    confirm,
    deleting: mutation.isPending,
  };
}
