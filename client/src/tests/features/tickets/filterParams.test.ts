import { describe, expect, it } from "vitest";
import {
  criterionFromSearch,
  queryFromCriterion,
  searchFromCriterion,
  UNSET_FILTER_VALUE,
} from "@/features/tickets/pages/TicketsPage/filterParams";

const ASSIGNEE_ID = "3f1a7c22-9b64-4d1e-8a2f-5c0e7b93d411";

describe("criterionFromSearch", () => {
  it("lit les valeurs multiples d'un champ", () => {
    expect(criterionFromSearch({ status: "Closed,Resolved" })).toEqual({
      field: "status",
      values: ["Closed", "Resolved"],
    });
  });

  it("ne retient qu'un seul champ quand l'URL en porte plusieurs", () => {
    expect(criterionFromSearch({ priority: "High", type: "Bug" })).toEqual({
      field: "priority",
      values: ["High"],
    });
  });

  it("ramène les valeurs héritées en minuscules sur les valeurs canoniques", () => {
    expect(
      criterionFromSearch({ status: "inprogress,resolved,InProgress" }),
    ).toEqual({ field: "status", values: ["InProgress", "Resolved"] });
  });

  it("déduplique et retire les espaces superflus", () => {
    expect(
      criterionFromSearch({ priority: " High , Critical , High" }),
    ).toEqual({ field: "priority", values: ["High", "Critical"] });
  });

  it("conserve la valeur non affectée sur les références", () => {
    expect(
      criterionFromSearch({
        assignedTo: `${UNSET_FILTER_VALUE},${ASSIGNEE_ID}`,
      }),
    ).toEqual({
      field: "assignedTo",
      values: [UNSET_FILTER_VALUE, ASSIGNEE_ID],
    });
  });

  it("ne retient aucun critère sans valeur", () => {
    expect(criterionFromSearch({ priority: "", status: " , " })).toBeNull();
  });
});

describe("searchFromCriterion", () => {
  it("sérialise les valeurs du champ retenu", () => {
    expect(
      searchFromCriterion({ field: "status", values: ["Closed", "Resolved"] }),
    ).toEqual({
      priority: undefined,
      status: "Closed,Resolved",
      type: undefined,
      assignedTo: undefined,
      project: undefined,
    });
  });

  it("vide tous les champs quand il n'y a plus de critère", () => {
    const search = searchFromCriterion(null);

    expect(Object.values(search).every((value) => value === undefined)).toBe(
      true,
    );
  });

  it("fait un aller-retour stable avec criterionFromSearch", () => {
    const criterion = criterionFromSearch({ project: ASSIGNEE_ID });

    expect(criterionFromSearch(searchFromCriterion(criterion))).toEqual(
      criterion,
    );
  });
});

describe("queryFromCriterion", () => {
  it("produit un tableau pour l'API", () => {
    expect(
      queryFromCriterion({ field: "type", values: ["Bug", "Security"] }),
    ).toEqual({ type: ["Bug", "Security"] });
  });

  it("ne produit rien sans critère", () => {
    expect(queryFromCriterion(null)).toEqual({});
  });
});
