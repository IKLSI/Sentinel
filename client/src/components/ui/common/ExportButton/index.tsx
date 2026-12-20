import FileDownloadOutlined from "@mui/icons-material/FileDownloadOutlined";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";

import type React from "react";
import type { ExportButtonProps } from "@/components/ui/common/types";

export const ExportButton: React.FC<ExportButtonProps> = ({
  onClick,
  exporting,
  label,
  showIcon = true,
  sx,
}) => (
  <Button
    variant="outlined"
    color="inherit"
    size="small"
    disabled={exporting}
    sx={[
      {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        flexShrink: 0,
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
    onClick={onClick}
  >
    {exporting && <CircularProgress size={12} color="inherit" />}
    {!exporting && showIcon && <FileDownloadOutlined sx={{ fontSize: 14 }} />}
    {label}
  </Button>
);
