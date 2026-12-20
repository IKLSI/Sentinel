import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useT } from "@/contexts/I18nContext";
import { useSnackbar } from "@/contexts/SnackbarContext";
import type { Ticket } from "@/domains/tickets/types";

export const useTicketCreatedSnackbar = () => {
  const t = useT();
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
