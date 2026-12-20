import { DependencyChangeKind } from "@/components/features/Deployments/constants";
import type { DependencyListRow } from "@/components/features/Deployments/types";

export const rowStatus = (row: DependencyListRow) => {
  if (row.vulnerabilities.length > 0) return { key: null, tone: "var(--red)" };
  if (row.change === DependencyChangeKind.Added)
    return { key: "Added", tone: "var(--green)" };
  if (row.change === DependencyChangeKind.Removed)
    return { key: "Removed", tone: "var(--muted2)" };
  if (row.change === DependencyChangeKind.Downgraded)
    return { key: "Downgraded", tone: "var(--orange)" };
  if (row.isMajor) return { key: "major", tone: "var(--orange)" };
  return null;
};

export const needsAttention = (row: DependencyListRow) => {
  const status = rowStatus(row);
  return (
    status !== null &&
    (status.key === null ||
      status.key === "major" ||
      status.key === "Downgraded")
  );
};
