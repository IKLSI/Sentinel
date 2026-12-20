import type { Remediation } from "@/domains/projects/types";

export const IN_PROGRESS_STATUSES = new Set<Remediation["status"]>([
  "Queued",
  "Running",
]);

export const bannerSx = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
  px: "20px",
  py: "14px",
  borderBottom: "1px solid var(--border)",
  background:
    "linear-gradient(90deg, var(--accent-subtle), transparent 65%), var(--s1)",
} as const;

export const bannerIconSx = {
  flexShrink: 0,
  display: "grid",
  placeItems: "center",
  width: 34,
  height: 34,
  borderRadius: "var(--r)",
  color: "var(--accent)",
  border: "1px solid var(--accent-border)",
} as const;

export const bannerTextSx = {
  display: "flex",
  flexDirection: "column",
  gap: "2px",
  minWidth: 0,
  flex: 1,
} as const;

export const bannerTitleSx = {
  fontSize: "13px",
  fontWeight: 600,
  color: "var(--text)",
} as const;

export const bannerHintSx = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "12px",
  rowGap: "2px",
  fontSize: "12px",
  color: "var(--muted2)",
} as const;

export const majorWarningSx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
  color: "var(--orange)",
  fontWeight: 600,
} as const;
