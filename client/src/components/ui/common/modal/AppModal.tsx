import type React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import type { SxProps, Theme } from "@mui/material/styles";
import {
  MODAL_ACTIONS_SX,
  MODAL_TITLE_SX,
} from "@/components/ui/common/modal/modalSx";

const PADDED_CONTENT_SX = { pt: "20px !important" } as const;

const FLUSH_CONTENT_SX = {
  p: 0,
  display: "flex",
  flexDirection: "column",
} as const;

interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: "xs" | "sm" | "md" | "lg";
  pending?: boolean;
  flushContent?: boolean;
  paperSx?: SxProps<Theme>;
}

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
