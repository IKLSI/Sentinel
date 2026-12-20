export const RISE_TONE = "var(--green)";

export const FALL_TONE = "var(--red)";

export const signalSx = (tone: string) =>
  ({
    display: "inline-flex",
    alignItems: "center",
    gap: "1px",
    height: "13px",
    mt: "2px",
    fontSize: "10.5px",
    fontWeight: 650,
    whiteSpace: "nowrap",
    color: tone,
  }) as const;
