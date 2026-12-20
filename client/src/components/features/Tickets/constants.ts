import type { CreateTicketFormValues } from "@/components/features/Tickets/schemas";
import { TicketPriority, TicketType } from "@/enums";

export const EMPTY_CREATE_TICKET_FORM: CreateTicketFormValues = {
  title: "",
  description: "",
  priority: TicketPriority.Medium,
  type: TicketType.Bug,
};

const typeBadgeStyle: Record<TicketType, { bg: string; color: string }> = {
  [TicketType.Bug]: {
    bg: "color-mix(in srgb, var(--red) 12%, transparent)",
    color: "var(--red)",
  },
  [TicketType.Feature]: { bg: "var(--accent-subtle)", color: "var(--accent)" },
  [TicketType.Security]: {
    bg: "color-mix(in srgb, var(--orange) 12%, transparent)",
    color: "var(--orange)",
  },
  [TicketType.Performance]: {
    bg: "color-mix(in srgb, var(--cyan) 12%, transparent)",
    color: "var(--cyan)",
  },
  [TicketType.Maintenance]: {
    bg: "color-mix(in srgb, var(--muted2) 10%, transparent)",
    color: "var(--muted2)",
  },
  [TicketType.Question]: {
    bg: "color-mix(in srgb, var(--yellow) 12%, transparent)",
    color: "var(--yellow)",
  },
};

export const typeTileSx = (type: TicketType, size: number) => {
  const style = typeBadgeStyle[type];
  return {
    width: size,
    height: size,
    flexShrink: 0,
    display: "grid",
    placeItems: "center",
    borderRadius: `${Math.round(size * 0.28)}px`,
    color: style.color,
    background: style.bg,
    "& svg": { fontSize: Math.round(size * 0.53) },
  } as const;
};
