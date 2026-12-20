import type { Runtime } from "@/domains/projects/types";

const NEVER_ASSESSED_RANK = Number.MAX_SAFE_INTEGER;

const daysRank = (runtime: Runtime) =>
  runtime.daysRemaining ?? NEVER_ASSESSED_RANK;

export const sortByDeadline = (runtimes: Runtime[]) =>
  [...runtimes].sort(
    (a, b) => daysRank(a) - daysRank(b) || a.name.localeCompare(b.name),
  );
