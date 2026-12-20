import { DETAIL_PALETTE } from "@/components/routes/App/TicketDetail/constants";

export const LABEL_SX = {
  display: "inline-flex",
  alignItems: "center",
  gap: "7px",
  fontFamily: "var(--font-ui)",
  fontSize: "10.5px",
  fontWeight: 700,
  letterSpacing: "0.09em",
  textTransform: "uppercase",
  color: DETAIL_PALETTE.sectionLabel,
  whiteSpace: "nowrap",
  "& svg": { fontSize: 15, color: "var(--muted)" },
} as const;
