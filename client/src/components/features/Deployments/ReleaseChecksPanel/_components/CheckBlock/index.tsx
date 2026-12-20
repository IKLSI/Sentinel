import Box from "@mui/material/Box";
import type React from "react";
import type { Props } from "@/components/features/Deployments/ReleaseChecksPanel/_components/CheckBlock/types";

export const CheckBlock: React.FC<Props> = ({ block }) => (
  <Box
    component="li"
    sx={{
      display: "flex",
      alignItems: "baseline",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "2px 24px",
      px: "20px",
      py: "9px",
      borderTop: "1px solid color-mix(in srgb, var(--border) 60%, transparent)",
    }}
  >
    <Box sx={{ fontSize: "13px", fontWeight: 600, color: "var(--text)" }}>
      {block.heading}
    </Box>
    {block.entries.length > 0 && (
      <Box
        sx={{
          minWidth: 0,
          fontFamily: "var(--font-mono)",
          fontSize: "12px",
          color: "var(--muted2)",
          textAlign: "right",
          overflowWrap: "anywhere",
        }}
      >
        {block.entries.map((entry) => entry.text).join(" · ")}
      </Box>
    )}
  </Box>
);
