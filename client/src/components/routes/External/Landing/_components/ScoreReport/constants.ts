export const TITLE_ID = "landing-score-title";

export const cardSx = {
  width: "100%",
  display: "grid",
  gridTemplateColumns: "1fr",
  background: "var(--page)",
  borderRadius: "28px",
  boxShadow:
    "0 0 0 1px var(--line), 0 40px 80px -50px color-mix(in srgb, var(--ink) 35%, transparent)",
  overflow: "hidden",
  "@media (min-width:860px)": { gridTemplateColumns: "320px 1fr" },
} as const;
