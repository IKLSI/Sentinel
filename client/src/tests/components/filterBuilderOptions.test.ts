import { describe, expect, it } from "vitest";
import { labelledOptions } from "@/components/ui/forms/FilterBuilder/options";

const t = (key: string) => `t:${key}`;

describe("labelledOptions", () => {
  it("translates plain label keys in the given order", () => {
    expect(
      labelledOptions(t, ["b", "a"] as const, { a: "key.a", b: "key.b" }),
    ).toEqual([
      { value: "b", label: "t:key.b" },
      { value: "a", label: "t:key.a" },
    ]);
  });

  it("reads the label key of a config entry", () => {
    expect(labelledOptions(t, ["x"], { x: { labelKey: "key.x" } })).toEqual([
      { value: "x", label: "t:key.x" },
    ]);
  });
});
