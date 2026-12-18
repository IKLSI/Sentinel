export const JOBS_GRID_SX = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
  gap: "16px",
} as const;

export const JOB_CARD_SX = {
  display: "flex",
  flexDirection: "column",
  gap: "14px",
  p: "18px 20px 20px",
  background: "var(--s1)",
  border: "1px solid var(--border)",
  borderRadius: "var(--r-lg)",
  boxShadow: "var(--sh-1)",
} as const;

export const JOB_LAST_RUN_SX = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minHeight: "40px",
  px: "14px",
  borderRadius: "10px",
  background: "var(--s2)",
  border: "1px solid var(--border)",
} as const;
