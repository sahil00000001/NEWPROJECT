import {
  Drawer,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import TicketsDetailshandlers from "../handlers/TicketsDetailshandlers";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import { useTranslation } from "react-i18next";

const CancelTicketModal = ({ open, handleClose, handleConfirm }: any) => {
  const { reason, setReason } = TicketsDetailshandlers();
  const colors = palette();
  const { mode } = useThemeContext();
  const { t } = useTranslation(["AllTickets"]);

  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => {
        handleClose();
        setReason("");
      }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: "100%", md: "300px", lg: "450px" },
          height: "auto",
          maxHeight: "60vh !important",
          borderRadius: "12px 0 0 12px",
          position: "fixed",
          bottom: { xs: "29px", sm: "29px", md: "29px", lg: "29px" },
          right: 0,
          left: { xs: 0, sm: 0, md: "auto" },
          top: "36% !important",
        },
      }}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
          padding: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            {t("Are_you_sure", { ns: ["AllTickets"] })}
          </Typography>
          <IconButton
            onClick={() => {
              handleClose();
              setReason("");
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {t("This_procedure_irreversible", { ns: ["AllTickets"] })}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          {t("Do_you_want_to_proceed", { ns: ["AllTickets"] })}
        </Typography>
        <TextField
          label={
            <>
              {t("Reason", { ns: ["AllTickets"] })}
              <span style={{ color: "red" }}>*</span>
            </>
          }
          variant="outlined"
          fullWidth
          sx={{ mt: 2 }}
          multiline
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <Box
          sx={{ display: "flex", justifyContent: "right", mt: "auto", gap: 2 }}
        >
          <Button
            variant="outlined"
            onClick={() => {
              handleClose();
              setReason("");
            }}
            sx={{
              borderColor: buttonTheme.background,
              color: buttonTheme.background,
              "&:hover": {
                backgroundColor: `${buttonTheme.background}1A`,
                borderColor: buttonTheme.background,
              },
            }}
          >
            {t("No", { ns: ["AllTickets"] })}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              handleConfirm(reason);
            }}
            sx={{
              backgroundColor: currentThemebutton.background,
              "&:hover": {
                backgroundColor: currentThemebutton.background,
              },
            }}
            disabled={!reason.trim()}
          >
            {t("Yes_Cancel", { ns: ["AllTickets"] })}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default CancelTicketModal;
