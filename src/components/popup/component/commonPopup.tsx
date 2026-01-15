import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Paper, { PaperProps } from "@mui/material/Paper";
import Draggable from "react-draggable";
import { Box, DialogContentText } from "@mui/material";
import { IDraggableDialogProps } from "../modal/ConfirmPopupInterface";
import { palette } from "../../../theme/palette";
import { dialogStyles } from "../../../theme/styles";
import IconComponent from "./IconComponent";
import ButtonComponent from "./ButtonComponent";
import { CANCEL, DELETE } from "../contants/PopupContants";

const DraggablePaperComponent = (props: PaperProps) => (
  <Draggable
    handle="#draggable-dialog-title"
    cancel={'[class*="MuiDialogContent-root"]'}
  >
    <Paper
      sx={{ borderRadius: "10px", maxWidth: "500px !important" }}
      {...props}
    />
  </Draggable>
);

const StaticPaperComponent = (props: PaperProps) => (
  <Paper
    sx={{ borderRadius: "10px", maxWidth: "500px !important" }}
    {...props}
  />
);

const CommonPopup: React.FC<IDraggableDialogProps> = ({
  open,
  data,
  handleClose,
  handleCancel,
  isDraggable,
  displayText,
  disabled,
  iconType,
}) => {
  const colors = palette();
  const styles = dialogStyles;

  const PaperComponent = isDraggable
    ? DraggablePaperComponent
    : StaticPaperComponent;
  return (
    <Dialog
      open={open}
      PaperComponent={PaperComponent}
      aria-labelledby="draggable-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <Box
        sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}
      >
        <IconComponent type={iconType} />
      </Box>
      <DialogTitle
        id="draggable-dialog-title"
        sx={{
          ...styles.draggableDialogTitle,
          color: colors.grey[800],
        }}
        className="dialog-title"
      >
        {displayText?.title}
      </DialogTitle>
      <DialogContent
        sx={{
          textAlign: "center",
          padding: "0px 15px 0px 15px",
          display: "flex",
          justifyContent: "space-around",
        }}
      >
        <DialogContentText
          id="alert-dialog-description"
          sx={{
            ...styles.dialogContentText,
          }}
          className="dialog-content"
        >
          {displayText?.content}
          <span style={{ color: colors.grey[800] }}>
            {" "}
            <b>{data ? data + `?` : " "}</b>
          </span>
          {}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ ...styles.dialogActions }}>
        {iconType === DELETE || iconType === CANCEL ? (
          <>
            <ButtonComponent
              text={displayText?.cancel}
              onClick={handleCancel}
              variant="outlined"
              styles={() => ({
                color: colors.common.black,
                borderColor: colors.grey[300],
                "&:hover": {
                  borderColor: colors.grey[300],
                  backgroundColor: colors.common.white,
                },
                width: "250px",
                borderRadius: "10px",
                textTransform: "capitalize",
              })}
            />
            <ButtonComponent
              text={displayText?.ok}
              onClick={handleClose}
              disabled={disabled}
              styles={() => ({
                color: colors.common.white,
                backgroundColor: colors.error.light,
                borderRadius: "10px",
                "&:hover": {
                  backgroundColor: colors.error.light,
                },
                width: "250px",
                textTransform: "capitalize",
              })}
            />
          </>
        ) : (
          <ButtonComponent
            text={displayText?.ok}
            onClick={handleClose}
            disabled={disabled}
            styles={() => ({
              color: colors.common.white,
              backgroundColor: colors.info.light,
              borderRadius: "10px",
              "&:hover": {
                backgroundColor: colors.info.light,
              },
              width: "250px",
              textTransform: "capitalize",
            })}
          />
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CommonPopup;
