import ExpandMore from "@mui/icons-material/ExpandMore";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import type React from "react";
import type { Props } from "@/components/features/Deployments/DependenciesPanel/_components/SubHeading/types";

export const SubHeading: React.FC<Props> = ({
  label,
  count,
  open,
  onToggle,
}) => (
  <TableRow>
    <TableCell colSpan={2} sx={{ p: 0, background: "var(--s2)" }}>
      <ButtonBase
        onClick={onToggle}
        aria-expanded={open}
        sx={{
          width: "100%",
          justifyContent: "flex-start",
          gap: "6px",
          px: "20px",
          py: "8px",
          fontSize: "12px",
          fontWeight: 600,
          color: "var(--muted2)",
        }}
      >
        <ExpandMore
          aria-hidden
          sx={{
            fontSize: 18,
            transform: open ? "none" : "rotate(-90deg)",
            transition: "transform 0.15s",
          }}
        />
        {label}
        <Box component="span" sx={{ color: "var(--muted)" }}>
          {count}
        </Box>
      </ButtonBase>
    </TableCell>
  </TableRow>
);
