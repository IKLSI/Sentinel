import type { UseMutationResult } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { hideDeleted, restoreDeleted } from "@/domains/pendingDeletions";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useUndoSnackbar } from "@/hooks/useUndoSnackbar";

interface DeleteDialogOptions {
  undoable?: boolean;
}

export function useDeleteDialog<T extends { id: string }>(
  mutation: UseMutationResult<void, Error, { id: string }>,
  errorKey: string,
  successMessage: (target: T) => string,
  { undoable = false }: DeleteDialogOptions = {},
) {
  const { popSnackbar } = useSnackbar();
  const popUndoSnackbar = useUndoSnackbar();
  const onError = useApiErrorSnackbar(errorKey);
  const [target, setTarget] = useState<T | null>(null);

  const closeDialog = useCallback(() => setTarget(null), []);

  const confirm = () => {
    if (!target) return;
    const deleted = target;
    if (undoable) {
      const restore = () => restoreDeleted(deleted.id);
      setTarget(null);
      hideDeleted(deleted.id);
      popUndoSnackbar(successMessage(deleted), restore, {
        onExpire: () =>
          mutation.mutateAsync({ id: deleted.id }).catch((err) => {
            restore();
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
