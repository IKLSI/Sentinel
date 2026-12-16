import type React from "react";
import Box from "@mui/material/Box";
import { CARD_SX } from "@/helpers/cardSx";

interface Props {
  title: string;
  count?: number;
  action?: React.ReactNode;
  children: React.ReactNode;
}

export const SectionCard: React.FC<Props> = ({
  title,
  count,
  action,
  children,
}) => (
  <Box component="section" sx={{ ...CARD_SX, borderRadius: "var(--r-lg)" }}>
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        height: "48px",
        px: "20px",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <Box
        component="h3"
        sx={{ m: 0, fontSize: "14px", fontWeight: 700, color: "var(--text)" }}
      >
        {title}
      </Box>
      {count !== undefined && (
        <Box
          component="span"
          sx={{
            minWidth: "22px",
            px: "7px",
            borderRadius: "999px",
            textAlign: "center",
            fontSize: "11.5px",
            fontWeight: 700,
            lineHeight: "20px",
            color: "var(--muted2)",
            background: "var(--s2)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {count}
        </Box>
      )}
      {action && <Box sx={{ ml: "auto" }}>{action}</Box>}
    </Box>
    {children}
  </Box>
);
