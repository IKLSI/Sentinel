import { TicketPriority } from "@/enums";

export const FILLED_BARS: Record<TicketPriority, number> = {
  [TicketPriority.Critical]: 3,
  [TicketPriority.High]: 3,
  [TicketPriority.Medium]: 2,
  [TicketPriority.Low]: 1,
};

export const BAR_HEIGHTS = [5, 8, 11];

export const BAR_WIDTH = 3;

export const BAR_GAP = 2;
