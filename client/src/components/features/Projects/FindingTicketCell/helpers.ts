import { TicketStatus } from "@/enums";

export const variantOf = (status: string) => {
  if (status === TicketStatus.Resolved) return "green";
  if (status === TicketStatus.Closed) return "gray";
  return "blue";
};
