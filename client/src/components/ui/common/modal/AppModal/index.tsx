import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import type React from "react";
import {
  FLUSH_CONTENT_SX,
  PADDED_CONTENT_SX,
} from "@/components/ui/common/modal/AppModal/constants";
import {
  MODAL_ACTIONS_SX,
  MODAL_TITLE_SX,
} from "@/components/ui/common/modal/modalSx";
import type { AppModalProps } from "@/components/ui/common/modal/types";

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
