import type { CSSProperties } from "react";

declare module "@mui/material/styles" {
  interface TypographyVariants {
    label: CSSProperties;
    cardTitle: CSSProperties;
    displayTitle: CSSProperties;
    monoLabel: CSSProperties;
    monoCaption: CSSProperties;
  }

  interface TypographyVariantsOptions {
    label?: CSSProperties;
    cardTitle?: CSSProperties;
    displayTitle?: CSSProperties;
    monoLabel?: CSSProperties;
    monoCaption?: CSSProperties;
  }
}

export const typographyVariants = {
  label: {
    fontSize: "12.5px",
    fontWeight: 600,
    letterSpacing: "-0.005em",
  },
  cardTitle: {
    fontSize: "13px",
    fontWeight: 600,
    letterSpacing: "-0.01em",
  },
  displayTitle: {
    fontFamily: "var(--font-display)",
    fontSize: "15.5px",
    fontWeight: 650,
    letterSpacing: "-0.02em",
    lineHeight: 1.2,
  },
  monoLabel: {
    fontSize: "11.5px",
    fontWeight: 600,
  },
  monoCaption: {
    fontSize: "11.5px",
    fontWeight: 500,
  },
  overline: {
    fontFamily: "inherit",
    fontSize: "10px",
    fontWeight: 700,
    lineHeight: "inherit",
    letterSpacing: "0.09em",
    textTransform: "uppercase" as const,
  },
};
