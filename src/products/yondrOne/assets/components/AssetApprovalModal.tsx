import React from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import { dialogStyles } from "../../../../theme/styles";
import { ICONS } from "../../../../assets/Icons";
import { useThemeContext } from "../../../../theme/ThemeProvider";

interface AssetApprovalModalProps {
  open: boolean;
  onClose: () => void;
  onApprove: () => void;
}

const AssetApprovalModal: React.FC<AssetApprovalModalProps> = ({
  open,
  onClose,
  onApprove,
}) => {
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const styles = dialogStyles;
  const { mode } = useThemeContext();
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  return (
    <Dialog
      open={open}
      onClose={onClose}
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
            src={mode === "light" ? ICONS.CP_Warning : ICONS.WARNING}
            alt="Approval Icon"
            className="cancel-img"
          />
        </div>
      </Box>

      <DialogTitle
        id="draggable-dialog-title"
        sx={{
          ...styles.draggableDialogTitle,
          color: colors.grey[800],
        }}
        className="dialog-title"
      >
        {t("Asset Approval Request", { ns: ["assetregister"] }) ||
          "Asset Approval Request"}
      </DialogTitle>

      <DialogContent
        sx={{
          textAlign: "center",
          padding: "0px 15px",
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
          {t("approvalMessage", { ns: ["assetregister"] })}
          <span
            style={{
              color: colors.grey[800],
              display: "inline-block",
              wordBreak: "break-word",
              width: "100%",
            }}
          >
            <b>{t("approvalQuestion", { ns: ["assetregister"] })}</b>
          </span>
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ ...styles.dialogActions }}>
        <Button
          onClick={onClose}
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
          {t("no", { ns: ["assetregister"] })}
        </Button>
        <Button
          onClick={onApprove}
          sx={{
            borderRadius: "10px",
            color: currentTheme.text,
            backgroundColor: currentTheme.background,
            "&:hover": {
              backgroundColor: currentTheme.background,
            },
            width: "250px",
            textTransform: "capitalize",
          }}
        >
          {t("yes", { ns: ["assetregister"] })}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AssetApprovalModal;
