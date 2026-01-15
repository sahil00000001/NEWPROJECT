import {
  Dialog,
  DialogTitle,
  IconButton,
  Divider,
  Typography,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import AlarmsPopupHandler from "./handler/AlarmsPopupHandler";
import { palette } from "../../theme/palette";
import { dialogStyles } from "../../theme/styles";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { SimpleDialogProps } from "./modal/ConfirmPopupInterface";
import { styled } from "@mui/material/styles";
import Tooltip, { TooltipProps, tooltipClasses } from "@mui/material/Tooltip";
import "./Popup.scss";
import { RootState } from "../../store/Store";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

const Popup = (props: SimpleDialogProps) => {
  const { onClose, open, popupData, setBgInactive } = props;
  const { t } = useTranslation(["common"]);
  const colors = palette();
  const styles = dialogStyles;
  const { handleClose, handleStatusChange, diabledButton } = AlarmsPopupHandler(
    { onClose, setBgInactive }
  );
  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );
  const BootstrapTooltip = styled(({ className, ...props }: TooltipProps) => (
    <Tooltip {...props} arrow classes={{ popper: className }} />
  ))(({ theme }: any) => ({
    [`& .${tooltipClasses.arrow}`]: {
      color: theme.palette.common.black,
    },
    [`& .${tooltipClasses.tooltip}`]: {
      backgroundColor: theme.palette.common.black,
    },
  }));

  return (
    <Dialog
      onClose={handleClose}
      open={open}
      PaperProps={{
        sx: {
          backgroundColor: colors.grey[200],
          borderRadius: 4,
          margin: "20px auto",
        },
      }}
    >
      <DialogTitle
        className="alarm-name"
        sx={{
          ...styles.draggableDialogTitle,
          color: colors.error.darker,
          fontWeight: "600",
          padding: "0px 10px 10px 10px",
        }}
      >
        <IconButton
          sx={{
            ...styles.warningIconButton,
            color: colors.error.warningDark,
            backgroundColor: colors.error.warningLight,
          }}
        >
          <WarningAmberRoundedIcon />
        </IconButton>
        <BootstrapTooltip title={popupData?.alarmName}>
          <span>{popupData?.alarmName}</span>
        </BootstrapTooltip>
      </DialogTitle>
      <Divider
        sx={{ borderBottom: `2px solid ${colors.grey[300]}` }}
        variant="middle"
      />

      <DialogContent sx={{ padding: "24px" }}>
        <Typography className="popup-text">
          <span style={{ color: colors.grey[600] }}>
            {" "}
            {t("siteName", { ns: ["common"] })}
            {":"}
          </span>{" "}
          {defaultSite && defaultSite}
        </Typography>
      </DialogContent>
      <Divider
        sx={{ borderBottom: `2px dotted ${colors.grey[300]}` }}
        variant="middle"
      />
      <DialogActions sx={{ padding: "20px" }}>
        <Button
          variant="contained"
          onClick={() => handleClose()}
          sx={{
            backgroundColor: colors.error.contrastText,
            color: colors.common.black,
            borderRadius: "10px",
            fontWeight: 400,
            textTransform: "capitalize",
            border: `1px solid ${colors.grey[300]}`,

            "&:hover": {
              boxShadow: "3",
              backgroundColor: colors.common.white,
              border: `1px solid ${colors.grey[300]}`,
            },
          }}
        >
          {t("cancel", { ns: ["common"] })}
        </Button>
        <Button
          variant="contained"
          disabled={diabledButton}
          onClick={() => handleStatusChange(popupData)}
          sx={{
            backgroundColor: colors.common.orange,
            textTransform: "capitalize",
            fontWeight: 400,
            color: colors.common.white,
            borderRadius: "10px",
            "&:hover": {
              boxShadow: "3",
              backgroundColor: colors.common.orange,
            },
          }}
        >
          {diabledButton
            ? `${t("acknowledged", { ns: ["common"] })}`
            : `${t("acknowledge", { ns: ["common"] })}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default Popup;
