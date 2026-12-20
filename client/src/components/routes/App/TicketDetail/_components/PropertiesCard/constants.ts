import { DETAIL_PALETTE } from "@/components/routes/App/TicketDetail/constants";
import { FindingKind } from "@/enums";

export const findingKindLabelKeys: Record<string, string> = {
  [FindingKind.Vulnerability]: "tickets.finding_kind.vulnerability",
  [FindingKind.OutdatedDependency]: "tickets.finding_kind.outdated_dependency",
  [FindingKind.EolRuntime]: "tickets.finding_kind.eol_runtime",
};

export const valueSx = {
  color: DETAIL_PALETTE.fieldValue,
  fontWeight: 400,
  fontSize: "12px",
};

export const emptyValueSx = { ...valueSx, color: DETAIL_PALETTE.muted };

export const ASSIGN_ME_SX = {
  font: "inherit",
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  height: "26px",
  pl: "8px",
  pr: "10px",
  ml: "-2px",
  borderRadius: "999px",
  border: "1px dashed color-mix(in srgb, var(--accent) 45%, transparent)",
  fontSize: "12px",
  fontWeight: 500,
  lineHeight: 1,
  color: "var(--text-secondary)",
  transition: "color 0.15s, background 0.15s, border-color 0.15s",
  "&:hover, &:focus-visible": {
    color: "var(--accent)",
    borderStyle: "solid",
    borderColor: "var(--accent)",
    background: "var(--accent-subtle)",
  },
  "&.Mui-disabled": { opacity: 0.55 },
} as const;

export const ASSIGN_ME_ICON_SX = {
  display: "block",
  flexShrink: 0,
  fontSize: 15,
} as const;
