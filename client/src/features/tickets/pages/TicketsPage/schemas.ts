import { TicketPriority, TicketStatus, TicketType } from "@/enums";
import { z } from "zod";

export const createTicketSchema = z.object({
  title: z.string().trim().min(1, { message: "tickets.list.title_required" }),
  description: z.string(),
  priority: z.enum(TicketPriority),
  type: z.enum(TicketType),
  projectId: z.string().optional(),
  assignedToId: z.string().optional(),
});
export type CreateTicketFormValues = z.infer<typeof createTicketSchema>;

export const editTicketSchema = z.object({
  title: z.string().trim().min(1, { message: "tickets.list.title_required" }),
  description: z.string(),
  priority: z.enum(TicketPriority),
  type: z.enum(TicketType),
  status: z.enum(TicketStatus),
  projectId: z.string(),
  assignedToId: z.string(),
});
export type EditTicketFormValues = z.infer<typeof editTicketSchema>;
