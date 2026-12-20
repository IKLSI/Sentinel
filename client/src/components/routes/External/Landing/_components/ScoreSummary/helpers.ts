export const ceilingKeyOf = (reason: string | null) =>
  reason ? `landing.score.ceiling.${reason}` : "landing.score.ceiling.none";
