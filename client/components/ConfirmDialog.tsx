import React, { useCallback } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogProps, DialogTitle } from "@mui/material";

export interface ConfirmDialogProps extends Omit<DialogProps, "onClose" | "children" | "content"> {
  header?: React.ReactNode;
  content?: React.ReactNode;
  onClose?: () => void;
  onConfirm?: () => void;
  closeOnConfirm?: boolean;
}

export default function ConfirmDialog({ header, content, onConfirm, onClose, closeOnConfirm = true, ...rest }: ConfirmDialogProps) {
  const onConfirmClick = useCallback(() => {
    if(onConfirm) onConfirm();
    if(onClose && closeOnConfirm) onClose();
  }, [closeOnConfirm, onClose, onConfirm]);
  
  return (
    <Dialog {...rest} onClose={onClose} PaperProps={{ elevation: 6 }}>
      <DialogTitle>{header}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {content}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary">Cancel</Button>
        <Button onClick={onConfirmClick} color="primary" autoFocus>Confirm</Button>
      </DialogActions>
    </Dialog>
  )
}
