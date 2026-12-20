export const metricSx = (emphasized: boolean, color: string | undefined) => ({
  color: emphasized ? color : "var(--muted2)",
  fontWeight: emphasized ? 700 : 500,
  fontSize: "13px",
  lineHeight: 1.25,
  fontFamily: "var(--font-mono)",
});
