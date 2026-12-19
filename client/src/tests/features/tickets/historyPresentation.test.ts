import { describe, expect, it } from "vitest";
import type { TicketHistory } from "@/domains/tickets/types";
import {
  TicketHistoryKind,
  TicketPriority,
  TicketStatus,
  TicketType,
} from "@/enums";
import { HISTORY_TONES } from "@/features/tickets/pages/TicketDetailPage/constants";
import { historyPresentation } from "@/features/tickets/pages/TicketDetailPage/helpers";

const t = (key: string, vars?: Record<string, string | number>) =>
  vars ? `${key}:${JSON.stringify(vars)}` : key;

const entry = (overrides: Partial<TicketHistory>): TicketHistory => ({
  id: "h-1",
  userName: "Ada Lovelace",
  kind: TicketHistoryKind.FieldChanged,
  field: "",
  oldValue: null,
  newValue: null,
  createdAt: "2026-12-01T08:00:00Z",
  assigneeName: null,
  fromStatus: null,
  toStatus: null,
  fromPriority: null,
  toPriority: null,
  fromType: null,
  toType: null,
  ...overrides,
});

describe("historyPresentation", () => {
  it("affiche la création du ticket", () => {
    const event = historyPresentation(
      entry({ kind: TicketHistoryKind.Created }),
      t,
    );

    expect(event.tone).toBe(HISTORY_TONES.created);
    expect(event.message).toBe("tickets.detail.history_created");
  });

  it("traduit les statuts d'un changement de statut", () => {
    const event = historyPresentation(
      entry({
        kind: TicketHistoryKind.StatusChanged,
        fromStatus: TicketStatus.InProgress,
        toStatus: TicketStatus.Resolved,
      }),
      t,
    );

    expect(event.tone).toBe(HISTORY_TONES.status);
    expect(event.message).toBe(
      `tickets.detail.history_status_change:${JSON.stringify({
        from: "tickets.status.in_progress",
        to: "tickets.status.resolved",
      })}`,
    );
  });

  it("traduit les priorités et les types", () => {
    expect(
      historyPresentation(
        entry({
          kind: TicketHistoryKind.PriorityChanged,
          fromPriority: TicketPriority.Low,
          toPriority: TicketPriority.Critical,
        }),
        t,
      ).message,
    ).toBe(
      `tickets.detail.history_priority_change:${JSON.stringify({
        from: "tickets.priority.low",
        to: "tickets.priority.critical",
      })}`,
    );
    expect(
      historyPresentation(
        entry({
          kind: TicketHistoryKind.TypeChanged,
          fromType: TicketType.Bug,
          toType: TicketType.Security,
        }),
        t,
      ).message,
    ).toBe(
      `tickets.detail.history_type_change:${JSON.stringify({
        from: "tickets.type.bug",
        to: "tickets.type.security",
      })}`,
    );
  });

  it("affiche le nom résolu par le serveur, un repli pour un membre inconnu et la désassignation", () => {
    const assigned = (assigneeName: string | null) =>
      historyPresentation(
        entry({ kind: TicketHistoryKind.Assigned, assigneeName }),
        t,
      ).message;

    expect(assigned("Grace Hopper")).toBe(
      `tickets.detail.history_assigned:${JSON.stringify({ name: "Grace Hopper" })}`,
    );
    expect(assigned(null)).toBe(
      `tickets.detail.history_assigned:${JSON.stringify({ name: "tickets.detail.unknown_user" })}`,
    );
    expect(
      historyPresentation(entry({ kind: TicketHistoryKind.Unassigned }), t)
        .message,
    ).toBe(
      `tickets.detail.history_assigned:${JSON.stringify({ name: "tickets.detail.unassigned" })}`,
    );
  });

  it("affiche les valeurs brutes d'un champ non typé", () => {
    expect(
      historyPresentation(
        entry({ field: "Title", oldValue: "Avant", newValue: "Après" }),
        t,
      ).message,
    ).toBe("Title Avant → Après");
    expect(historyPresentation(entry({ field: "Title" }), t).message).toBe(
      `tickets.detail.history_field_updated:${JSON.stringify({ field: "Title" })}`,
    );
  });
});
