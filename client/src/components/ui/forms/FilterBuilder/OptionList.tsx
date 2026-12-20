import Box from "@mui/material/Box";
import type React from "react";
import type { OptionListProps } from "@/components/ui/forms/FilterBuilder/types";

export const OptionList: React.FC<OptionListProps> = ({
  emptyLabel,
  isEmpty,
  multiSelectable,
  children,
}) => (
  <Box
    role="listbox"
    aria-multiselectable={multiSelectable}
    sx={{ p: "5px", maxHeight: "240px", overflowY: "auto" }}
  >
    {isEmpty ? (
      <Box
        sx={{
          py: "14px",
          textAlign: "center",
          fontSize: "11.5px",
          color: "var(--muted)",
        }}
      >
        {emptyLabel}
      </Box>
    ) : (
      children
    )}
  </Box>
);
