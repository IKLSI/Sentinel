import ChevronRightRounded from "@mui/icons-material/ChevronRightRounded";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type React from "react";
import { LABEL_CLASS } from "@/components/features/Dashboard/CardLink/constants";
import type { Props } from "@/components/features/Dashboard/CardLink/types";

export const CardLink: React.FC<Props> = ({ label, onClick }) => (
  <ButtonBase
    onClick={onClick}
    sx={{
      display: "inline-flex",
      alignItems: "center",
      gap: "1px",
      height: "26px",
      fontSize: "12px",
      fontWeight: 600,
      color: "var(--muted2)",
      borderRadius: "var(--r-xs)",
      whiteSpace: "nowrap",
      [`& .${LABEL_CLASS}`]: { transition: "color 150ms ease" },
      "& svg": { fontSize: 16, opacity: 0.7 },
      [`&:hover .${LABEL_CLASS}`]: { color: "var(--accent)" },
      "&.Mui-focusVisible": { outline: "2px solid var(--accent)" },
    }}
  >
    <Box component="span" className={LABEL_CLASS}>
      {label}
    </Box>
    <ChevronRightRounded />
  </ButtonBase>
);
