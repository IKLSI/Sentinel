import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type React from "react";
import type { SaveFooterProps } from "@/components/ui/forms/types";

export const SaveFooter: React.FC<SaveFooterProps> = ({
  onSave,
  saving,
  disabled,
  label,
  savingLabel,
  py = "8px",
}) => (
  <Box sx={{ px: "16px", py, display: "flex", justifyContent: "flex-end" }}>
    <Button
      variant="contained"
      size="small"
      onClick={onSave}
      disabled={saving || disabled}
      sx={{ minWidth: "110px" }}
    >
      {saving ? savingLabel : label}
    </Button>
  </Box>
);
