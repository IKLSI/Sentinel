import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";

import type React from "react";
import {
  MODAL_ACTIONS_SX,
  MODAL_TITLE_SX,
} from "@/components/ui/common/modal/modalSx";
import type { AppModalProps } from "@/components/ui/common/modal/types";

const PADDED_CONTENT_SX = { pt: "20px !important" } as const;

const FLUSH_CONTENT_SX = {
  p: 0,
  display: "flex",
  flexDirection: "column",
} as const;

export const AppModal: React.FC<AppModalProps> = ({
  open,
  onClose,
  title,
  children,
  actions,
  maxWidth = "sm",
  pending = false,
  flushContent = false,
  paperSx,
}) => (
  <Dialog
    open={open}
    onClose={pending ? undefined : onClose}
    maxWidth={maxWidth}
    fullWidth
    slotProps={{ paper: { sx: paperSx } }}
  >
    <DialogTitle sx={{ ...MODAL_TITLE_SX, p: "16px 24px" }}>
      {title}
    </DialogTitle>
    <DialogContent sx={flushContent ? FLUSH_CONTENT_SX : PADDED_CONTENT_SX}>
      {children}
    </DialogContent>
    {actions && (
      <DialogActions sx={{ ...MODAL_ACTIONS_SX, p: "14px 20px" }}>
        {actions}
      </DialogActions>
    )}
  </Dialog>
);
