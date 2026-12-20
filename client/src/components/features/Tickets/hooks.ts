import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { EMPTY_CREATE_TICKET_FORM } from "@/components/features/Tickets/constants";
import {
  queryFromCriterion,
  TICKETS_DEFAULT_SORT,
} from "@/components/features/Tickets/filterParams";
import { toTicketRestore } from "@/components/features/Tickets/helpers";
import {
  type CreateTicketFormValues,
  createTicketSchema,
  type EditTicketFormValues,
  editTicketSchema,
} from "@/components/features/Tickets/schemas";
import type { FilterCriterion } from "@/components/ui/forms/FilterBuilder/types";
import { useSnackbar } from "@/contexts/SnackbarContext";
import { invalidateKeys } from "@/domains/helpers";
import { ticketKeys } from "@/domains/tickets/constants";
import { useExportTicketsExcelMutation } from "@/domains/tickets/downloads";
import {
  hideCachedTicket,
  useCreateTicketMutation,
  useDeleteTicketMutation,
  useUpdateTicketMutation,
} from "@/domains/tickets/mutations";
import { useTicketsQuery } from "@/domains/tickets/queries";
import type {
  CreateTicket,
  Ticket,
  UpdateTicket,
} from "@/domains/tickets/types";
import { TicketPriority, TicketStatus, TicketType } from "@/enums";
import { useApiErrorSnackbar } from "@/hooks/useApiErrorSnackbar";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { useServerListing } from "@/hooks/useServerListing";
import { useUndoSnackbar } from "@/hooks/useUndoSnackbar";

export const useTicketsListing = (
  criterion: FilterCriterion | null,
  onCriterionChange: (criterion: FilterCriterion | null) => void,
) => {
  const { debouncedSearch, criteria, listParams, ...listing } =
    useServerListing({
      criterion,
      onCriterionChange,
      defaultSort: TICKETS_DEFAULT_SORT,
      criteriaOf: queryFromCriterion,
    });
  const exportTicketsMutation = useExportTicketsExcelMutation();
  const onExportError = useApiErrorSnackbar("tickets.list.export_error");

  const handleExport = () => {
    exportTicketsMutation.mutate(
      {
        ...criteria,
        search: debouncedSearch || undefined,
      },
      { onError: onExportError },
    );
  };

  const ticketsQuery = useTicketsQuery(listParams);

  return {
    ...listing,
    handleExport,
    exporting: exportTicketsMutation.isPending,
    ticketsQuery,
    hasFiltersApplied: !!debouncedSearch || !!criterion,
  };
};

export const useDeleteTicketDialog = () => {
  const { t } = useTranslation();
  const dialog = useDeleteDialog<{ id: string; reference: string }>(
    useDeleteTicketMutation(),
    "tickets.list.delete_error",
    ({ reference }) => t("tickets.list.delete_success", { reference }),
    {
      hide: ({ id }) => hideCachedTicket(id),
      restore: () => invalidateKeys([ticketKeys.lists()]),
    },
  );
  const { setTarget } = dialog;

  const openDialog = useCallback(
    (id: string, reference: string) => setTarget({ id, reference }),
    [setTarget],
  );

  return { ...dialog, openDialog };
};

export const useCreateTicketDialog = () => {
  const popTicketCreatedSnackbar = useTicketCreatedSnackbar();
  const onCreateError = useApiErrorSnackbar("tickets.list.create_error");
  const createTicketMutation = useCreateTicketMutation();
  const [open, setOpen] = useState(false);
  const [createAnother, setCreateAnother] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTicketFormValues>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: EMPTY_CREATE_TICKET_FORM,
  });

  const openDialog = useCallback(() => {
    reset(EMPTY_CREATE_TICKET_FORM);
    setOpen(true);
  }, [reset]);

  const closeDialog = useCallback(() => setOpen(false), []);

  const submit = handleSubmit((data) => {
    const payload: CreateTicket = {
      title: data.title,
      description: data.description,
      priority: data.priority,
      type: data.type,
    };
    if (data.projectId) payload.projectId = data.projectId;
    if (data.assignedToId) payload.assignedToId = data.assignedToId;
    createTicketMutation.mutate(
      { data: payload },
      {
        onSuccess: (created) => {
          if (createAnother) reset(EMPTY_CREATE_TICKET_FORM);
          else setOpen(false);
          popTicketCreatedSnackbar(created);
        },
        onError: onCreateError,
      },
    );
  });

  return {
    open,
    openDialog,
    closeDialog,
    register,
    errors,
    submit,
    submitting: createTicketMutation.isPending,
    createAnother,
    setCreateAnother,
  };
};

export const useEditTicketDialog = () => {
  const { t } = useTranslation();
  const popUndoSnackbar = useUndoSnackbar();
  const onEditError = useApiErrorSnackbar("tickets.list.edit_error");
  const updateTicketMutation = useUpdateTicketMutation();
  const [target, setTarget] = useState<Ticket | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditTicketFormValues>({
    resolver: zodResolver(editTicketSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: TicketPriority.Medium,
      type: TicketType.Bug,
      status: TicketStatus.New,
      projectId: "",
      assignedToId: "",
    },
  });

  const openDialog = useCallback(
    (ticket: Ticket) => {
      reset({
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        type: ticket.type,
        status: ticket.status,
        projectId: ticket.projectId ?? "",
        assignedToId: ticket.assignedToId ?? "",
      });
      setTarget(ticket);
    },
    [reset],
  );

  const closeDialog = useCallback(() => setTarget(null), []);

  const submit = handleSubmit(async (data) => {
    if (!target) return;
    const payload: UpdateTicket = {
      title: data.title,
      description: data.description,
      priority: data.priority,
      type: data.type,
      clearProject: !data.projectId,
      clearAssignee: !data.assignedToId,
    };
    if (data.projectId) payload.projectId = data.projectId;
    if (data.assignedToId) payload.assignedToId = data.assignedToId;
    if (data.status && data.status !== target.status)
      payload.status = data.status;
    try {
      await updateTicketMutation.mutateAsync({
        id: target.id,
        data: payload,
      });
      setTarget(null);
      popUndoSnackbar(
        t("tickets.list.edit_success", { reference: target.reference }),
        () =>
          updateTicketMutation
            .mutateAsync({ id: target.id, data: toTicketRestore(target) })
            .catch(onEditError),
      );
    } catch (err) {
      onEditError(err);
    }
  });

  return {
    open: !!target,
    openDialog,
    closeDialog,
    register,
    errors,
    submit,
    saving: updateTicketMutation.isPending,
  };
};

export const useTicketCreatedSnackbar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { popSnackbar } = useSnackbar();

  return useCallback(
    (ticket: Pick<Ticket, "id" | "reference">) =>
      popSnackbar(
        t("tickets.list.create_success", { reference: ticket.reference }),
        "success",
        {
          label: t("common.view"),
          onClick: () =>
            navigate({ to: "/tickets/$id", params: { id: ticket.id } }),
        },
      ),
    [navigate, popSnackbar, t],
  );
};
