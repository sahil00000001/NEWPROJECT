import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
} from "@mui/material";
import AddLogsModalHandler from "../handlers/AddLogsModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";

interface AddLogsModalProps {
  open: boolean;
  handleClose: () => void;
  cardDatamain: any;
}

const AddLogsModal = ({
  open,
  handleClose,
  cardDatamain,
}: AddLogsModalProps) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const { formData, handleSubmit, handleChange, handleLogClose } =
    AddLogsModalHandler({
      cardDatamain,
      handleClose,
    });
  return (
    <Dialog
      open={open}
      onClose={() => {
        handleLogClose();
        handleClose();
      }}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "12px",
        },
      }}
    >
      <DialogTitle sx={{ borderBottom: "1px solid #e0e0e0" }}>
        Add Log
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ mt: 2 }}>
          <TextField
            name="details"
            label="Details"
            multiline
            rows={4}
            value={formData.details}
            onChange={handleChange}
            fullWidth
            required
            sx={{ mb: 2 }}
          />
          <Box sx={{ mt: 4 }}>
            <FormControlLabel
              control={
                <Checkbox
                  name="isNotified"
                  checked={formData.isNotified}
                  onChange={handleChange}
                  color="primary"
                />
              }
              label="Is Notified"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, borderTop: "1px solid #e0e0e0" }}>
          <Button
            onClick={() => {
              handleLogClose();
              handleClose();
            }}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              borderColor: buttonTheme.background,
              color: buttonTheme.background,
              "&:hover": {
                borderColor: buttonTheme.background,
                backgroundColor: `${buttonTheme.background}1A`,
              },
            }}
          >
            Close
          </Button>
          <Button
            type="submit"
            variant="contained"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              backgroundColor: buttonTheme.background,
              "&:hover": {
                backgroundColor: buttonTheme.background,
              },
            }}
          >
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default AddLogsModal;
