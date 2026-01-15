import { Modal, Box, Typography, Button, TextField } from "@mui/material";
import TicketsDetailshandlers from "../handlers/TicketsDetailshandlers";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";

const CancelTicketModal = ({ open, handleClose, handleConfirm }: any) => {
  const { reason, setReason } = TicketsDetailshandlers();
  const colors = palette();
  const { mode } = useThemeContext();

  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 500,
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 3,
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          Are you sure you want to cancel the ticket?
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          This procedure is irreversible. So please ensure if you really want to
          cancel the ticket.
        </Typography>
        <Typography variant="body2" sx={{ mt: 1 }}>
          Do you want to proceed?
        </Typography>
        <TextField
          label="Reason *"
          variant="outlined"
          fullWidth
          sx={{ mt: 2 }}
          multiline
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <Box sx={{ display: "flex", justifyContent: "right", mt: 5, gap: 2 }}>
          <Button
            variant="outlined"
            onClick={handleClose}
            sx={{
              borderColor: buttonTheme.background,
              color: buttonTheme.background,
              "&:hover": {
                backgroundColor: `${buttonTheme.background}1A`,
                borderColor: buttonTheme.background,
              },
            }}
          >
            No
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
            Yes, Cancel
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};

export default CancelTicketModal;
