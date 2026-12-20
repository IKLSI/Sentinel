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
