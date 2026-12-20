import type React from "react";
import { createContext, useCallback, useContext, useMemo } from "react";
import { useTicketCreatedSnackbar } from "@/components/features/Tickets/useTicketCreatedSnackbar";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { useRemoveSuppressionMutation } from "@/domains/projects/mutations";
import { useCreateTicketFromFindingMutation } from "@/domains/tickets/mutations";
import type { FindingKind } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";

interface FindingActions {
  projectId: string;
  createTicket: (kind: FindingKind, findingKey: string) => void;
  creatingFindingKey: string | null;
  removeSuppression: (suppressionId: string) => void;
  removingSuppressionId: string | null;
}

export const FindingActionsContext = createContext<FindingActions | null>(null);

export const FindingActionsProvider: React.FC<{
  projectId: string;
  children: React.ReactNode;
}> = ({ projectId, children }) => {
  const t = useT();
  const { popSnackbar } = useSnackbar();
  const popTicketCreatedSnackbar = useTicketCreatedSnackbar();
  const createMutation = useCreateTicketFromFindingMutation();
  const removeMutation = useRemoveSuppressionMutation();
  const onCreateError = useApiErrorSnackbar("tech_health.ticket.create_error");
  const onRemoveError = useApiErrorSnackbar("tech_health.suppression.error");

  const createTicketMutate = createMutation.mutate;
  const removeSuppressionMutate = removeMutation.mutate;

  const createTicket = useCallback(
    (kind: FindingKind, findingKey: string) =>
      createTicketMutate(
        { data: { projectId, kind, findingKey } },
        {
          onSuccess: popTicketCreatedSnackbar,
          onError: onCreateError,
        },
      ),
    [createTicketMutate, projectId, onCreateError, popTicketCreatedSnackbar],
  );

  const removeSuppression = useCallback(
    (suppressionId: string) =>
      removeSuppressionMutate(
        { id: projectId, suppressionId },
        {
          onSuccess: () =>
            popSnackbar(t("tech_health.suppression.reactivated"), "success"),
          onError: onRemoveError,
        },
      ),
    [removeSuppressionMutate, projectId, onRemoveError, popSnackbar, t],
  );

  const creatingFindingKey = createMutation.isPending
    ? (createMutation.variables?.data.findingKey ?? null)
    : null;
  const removingSuppressionId = removeMutation.isPending
    ? (removeMutation.variables?.suppressionId ?? null)
    : null;

  const value = useMemo(
    () => ({
      projectId,
      createTicket,
      creatingFindingKey,
      removeSuppression,
      removingSuppressionId,
    }),
    [
      projectId,
      createTicket,
      creatingFindingKey,
      removeSuppression,
      removingSuppressionId,
    ],
  );

  return (
    <FindingActionsContext.Provider value={value}>
      {children}
    </FindingActionsContext.Provider>
  );
};

export const useFindingActions = (): FindingActions => {
  const context = useContext(FindingActionsContext);
  if (!context)
    throw new Error(
      "useFindingActions doit être utilisé dans un FindingActionsProvider",
    );
  return context;
};
