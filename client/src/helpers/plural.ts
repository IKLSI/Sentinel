export const pluralKey = (base: string, count: number) =>
  `${base}_${Math.abs(count) < 2 ? "one" : "other"}`;
