import {
  Box,
  Button,
  Drawer,
  TextField,
  Typography,
  IconButton,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddLogsModalHandler from "../handlers/AddLogsModalHandler";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import { t } from "i18next";
import { useSelector } from "react-redux";

interface AddLogsModalProps {
  open: boolean;
  handleClose: () => void;
  cardDatamain: any;
}

//const { t } = useTranslation(["AllTickets", "common"]);
const AddLogsModal = ({
  open,
  handleClose,
  cardDatamain,
}: AddLogsModalProps) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const workflowname = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );
  const { formData, handleSubmit, handleChange, handleLogClose } =
    AddLogsModalHandler({
      cardDatamain,
      handleClose,
    });
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => {
        handleLogClose();
        handleClose();
      }}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: "100%", md: "300px", lg: "400px" },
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
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e0e0e0",
            backgroundColor: "#fff",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              color: "text.primary",
              fontSize: "16px",
            }}
          >
            {t("AddLog", { ns: ["AllTickets"] })}
          </Typography>
          <IconButton
            onClick={() => {
              handleLogClose();
              handleClose();
            }}
            sx={{
              color: buttonTheme.background,
              "&:hover": {
                backgroundColor: `${buttonTheme.background}1A`,
              },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Content */}
        <form
          onSubmit={handleSubmit}
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#fff",
          }}
        >
          <Box
            sx={{
              flex: 1,
              p: 2,
              overflowY: "auto",
            }}
          >
            <TextField
              name="details"
              label="Details"
              multiline
              rows={3}
              value={formData.details}
              onChange={handleChange}
              fullWidth
              required
              sx={{
                "& .MuiInputLabel-asterisk": {
                  color: "red",
                },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
                "& .MuiOutlinedInput-input": {
                  resize: "none",
                  fontSize: "14px",
                },
              }}
              placeholder="Enter details..."
            />
            {workflowname?.workflowName === "Incident Management" && (
              <Box sx={{ mt: 3 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="isNotified"
                      checked={formData.isNotified}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label="Publish to Notification"
                />
              </Box>
            )}
          </Box>

          {/* Actions */}
          <Box
            sx={{
              p: 2,
              borderTop: "1px solid #e0e0e0",
              backgroundColor: "#fff",
              display: "flex",
              gap: 1.5,
              justifyContent: "flex-end",
            }}
          >
            <Button
              onClick={() => {
                handleLogClose();
                handleClose();
              }}
              variant="outlined"
              size="small"
              sx={{
                borderRadius: "6px",
                textTransform: "none",
                borderColor: buttonTheme.background,
                color: buttonTheme.background,
                minWidth: 80,
                height: 36,
                fontSize: "13px",
                "&:hover": {
                  borderColor: buttonTheme.background,
                  backgroundColor: `${buttonTheme.background}1A`,
                },
              }}
            >
              {t("Close", { ns: ["AllTickets"] })}
            </Button>
            <Button
              type="submit"
              disabled={formData.details?.length === 0}
              variant="contained"
              size="small"
              sx={{
                borderRadius: "6px",
                textTransform: "none",
                backgroundColor: buttonTheme.background,
                minWidth: 80,
                height: 36,
                fontSize: "13px",
                "&:hover": {
                  backgroundColor: buttonTheme.background,
                },
                "&:disabled": {
                  backgroundColor: "#cccccc",
                  color: "#666666",
                },
              }}
            >
              {t("Save", { ns: ["AllTickets"] })}
            </Button>
          </Box>
        </form>
      </Box>
    </Drawer>
  );
};

export default AddLogsModal;
