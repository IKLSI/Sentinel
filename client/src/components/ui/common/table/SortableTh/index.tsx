import ArrowDownwardOutlined from "@mui/icons-material/ArrowDownwardOutlined";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import TableCell from "@mui/material/TableCell";
import type React from "react";
import {
  ARROW_CLASS,
  IDLE_ARROW_OPACITY,
  JUSTIFY_BY_ALIGN,
  SORTABLE_LABEL_SX,
} from "@/components/ui/common/table/SortableTh/constants";
import type { SortableThProps } from "@/components/ui/common/table/types";

export const SortableTh: React.FC<SortableThProps> = ({
  children,
  align = "left",
  sortable = false,
  active = false,
  ascending = true,
  onSort,
  width,
}) => {
  const sorted = sortable && active;
  const labelSx = {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: JUSTIFY_BY_ALIGN[align],
    gap: "5px",
    width: "100%",
    padding: "10px 16px",
    typography: "monoLabel",
    color: sorted ? "var(--accent)" : "var(--muted)",
    userSelect: "none",
  } as const;

  const arrow = (
    <ArrowDownwardOutlined
      className={ARROW_CLASS}
      sx={{
        fontSize: 12,
        flexShrink: 0,
        opacity: sorted ? 1 : 0,
        transform: sorted && ascending ? "rotate(180deg)" : "none",
        transition: "opacity 0.12s, transform 0.12s",
        ...(align === "center" && {
          position: "absolute",
          left: "100%",
          top: "50%",
          ml: "5px",
          mt: "-6px",
        }),
      }}
    />
  );

  return (
    <TableCell
      aria-sort={
        sorted
          ? ascending
            ? "ascending"
            : "descending"
          : sortable
            ? "none"
            : undefined
      }
      sx={{
        width,
        [`&:hover .${ARROW_CLASS}`]: {
          opacity: sorted ? 1 : IDLE_ARROW_OPACITY,
        },
      }}
    >
      {sortable ? (
        <ButtonBase onClick={onSort} sx={{ ...labelSx, ...SORTABLE_LABEL_SX }}>
          {align === "center" ? (
            <Box component="span" sx={{ position: "relative" }}>
              {children}
              {arrow}
            </Box>
          ) : (
            <>
              {children}
              {arrow}
            </>
          )}
        </ButtonBase>
      ) : (
        <Box sx={labelSx}>{children}</Box>
      )}
    </TableCell>
  );
};
