import { z } from "zod";
import { TicketPriority, TicketStatus, TicketType } from "@/enums";

const ticketBaseSchema = z.object({
  title: z.string().trim().min(1, { message: "tickets.list.title_required" }),
  description: z.string(),
  priority: z.enum(TicketPriority),
  type: z.enum(TicketType),
});
type TicketBaseFormValues = z.infer<typeof ticketBaseSchema>;

export const createTicketSchema = ticketBaseSchema.extend({
  projectId: z.string().optional(),
  assignedToId: z.string().optional(),
});
export type CreateTicketFormValues = z.infer<typeof createTicketSchema>;

export const editTicketSchema = ticketBaseSchema.extend({
  status: z.enum(TicketStatus),
  projectId: z.string(),
  assignedToId: z.string(),
});
export type EditTicketFormValues = z.infer<typeof editTicketSchema>;

export type TicketFormFieldsValues = TicketBaseFormValues &
  Partial<Pick<EditTicketFormValues, "status" | "projectId" | "assignedToId">>;
