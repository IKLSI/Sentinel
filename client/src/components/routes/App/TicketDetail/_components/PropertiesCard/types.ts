import type React from "react";
import type { Ticket } from "@/domains/tickets/types";

export interface Props {
  ticket: Ticket;
}

export interface PropertyRow {
  key: string;
  label: string;
  value: React.ReactNode;
}
