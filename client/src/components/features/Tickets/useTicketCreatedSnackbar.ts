import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSnackbar } from "@/contexts/SnackbarContext";
import type { Ticket } from "@/domains/tickets/types";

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
