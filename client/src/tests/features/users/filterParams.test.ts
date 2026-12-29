import { describe, expect, it } from "vitest";
import { criterionFromSearch } from "@/components/routes/Admin/Users/filterParams";

describe("criterionFromSearch", () => {
  it("lit les valeurs multiples d'un champ", () => {
    expect(criterionFromSearch({ status: "Active,Suspended" })).toEqual({
      field: "status",
      values: ["Active", "Suspended"],
    });
  });

  it("ne retient qu'un seul champ quand l'URL en porte plusieurs", () => {
    expect(criterionFromSearch({ role: "Admin", status: "Active" })).toEqual({
      field: "role",
      values: ["Admin"],
    });
  });
});
