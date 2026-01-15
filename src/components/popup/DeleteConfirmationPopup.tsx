import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { palette } from "../../theme/palette";
import { dialogStyles } from "../../theme/styles";
import { ICONS } from "../../assets/Icons";
import { useThemeContext } from "../../theme/ThemeProvider";

const DeleteConfirmationPopup: React.FC<any> = ({
  open,
  handleCancel,
  handleClose,
  dialogCancelContent,
  data,
  variant,
  isWarning,
  warning = false,
  disabled = false,
}) => {
  const colors = palette();
  const styles = dialogStyles;
  const { mode } = useThemeContext();
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  let variantImg = null;
  switch (variant) {
    case "delete":
      variantImg = ICONS.DELETE;
      break;
    case "cancel":
      variantImg = ICONS.WARNING;
      break;
    case "planAhead":
      variantImg = ICONS.PLAN_AHEAD;
      break;
    case "leavePlanner":
      variantImg = ICONS.LEAVE_PLANNER;
      break;
    case "cleanPlanner":
      variantImg = ICONS.CLEAN_PLANNER;
      break;
    case "generate":
      variantImg = ICONS.GENERATE;
      break;
    case "plannerApprovalConfirmation":
      variantImg = ICONS.PLANNER_APPROVAL_CONFIRMATION;
      break;
    case "plannerSyncDates":
      variantImg = ICONS.PLANNER_SYNC_DATES;
      break;
    default:
      variantImg = ICONS.WARNING;
      if (variant) warning = true;
      break;
  }

  return (
    <Dialog
      open={open}
      aria-labelledby="draggable-dialog-title"
      aria-describedby="alert-dialog-description"
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          "--delete-img-bg": mode === "light" ? "#274C4C" : "#FF4848",
        }}
      >
        <div className="delete-icon">
          <img
            src={
              variant
                ? variantImg
                : warning
                ? mode === "light"
                  ? ICONS.CP_Warning
                  : ICONS.WARNING
                : mode === "light"
                ? ICONS.CP_Delete
                : ICONS.DELETE
            }
            alt={warning ? "Warning Icon" : "Delete Icon"}
            className={warning ? "cancel-img" : "delete-img"}
          />
        </div>
      </Box>
      <DialogTitle
        id="draggable-dialog-title"
        sx={{
          ...styles.draggableDialogTitle,
          color: isWarning ? colors.common.red : colors.grey[800],
        }}
        className="dialog-title"
      >
        {dialogCancelContent?.title}
      </DialogTitle>
      <DialogContent
        sx={{
          textAlign: "center",
          padding: "0px 15px ",
          display: "flex",
          justifyContent: "space-around",
          overflow: "visible",
        }}
      >
        <DialogContentText
          id="alert-dialog-description"
          sx={{
            ...styles.dialogContentText,
            wordBreak: "break-word",
            width: "100%",
          }}
          className="dialog-content"
        >
          {dialogCancelContent?.content}
          <span
            style={{
              color: colors.grey[800],
              display: "inline-block",
              wordBreak: "break-word",
              width: "100%",
            }}
          >
            <b>{data ? data + `?` : " "}</b>
          </span>
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ ...styles.dialogActions }}>
        <>
          <Button
            onClick={handleCancel}
            variant="outlined"
            sx={{
              color: colors.common.black,
              borderColor: colors.grey[300],
              "&:hover": {
                borderColor: colors.grey[300],
                backgroundColor: colors.common.white,
              },
              width: "250px",
              borderRadius: "10px",
              textTransform: "capitalize",
            }}
          >
            {dialogCancelContent?.cancel}
          </Button>
          <Button
            onClick={handleClose}
            disabled={disabled}
            sx={{
              borderRadius: "10px",
              color: currentTheme.text,
              backgroundColor: currentTheme.background,
              "&:hover": {
                backgroundColor: currentTheme.background,
              },
              "&.Mui-disabled": {
                backgroundColor: currentTheme.background,
                opacity: 0.7,
                color: currentTheme.text,
              },
              width: "250px",
              textTransform: "capitalize",
            }}
          >
            {dialogCancelContent?.ok}
          </Button>
        </>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteConfirmationPopup;
