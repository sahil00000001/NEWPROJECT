import {
  Drawer,
  Box,
  Typography,
  Button,
  TextField,
  IconButton,
  Checkbox,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { useState } from "react";
import dayjs, { Dayjs } from "dayjs";

import { useTranslation } from "react-i18next";
import TicketsDetailshandlers from "../../handlers/TicketsDetailshandlers";
import { palette } from "../../../../theme/palette";
import { useThemeContext } from "../../../../theme/ThemeProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

const DeferTicketModal = ({ open, handleClose, handleConfirm }: any) => {
  const { reason, setReason } = TicketsDetailshandlers();
  const colors = palette();
  const { mode } = useThemeContext();
  const { t } = useTranslation(["AllTickets"]);

  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [startDateError, setStartDateError] = useState<string>("");
  const [endDateError, setEndDateError] = useState<string>("");
  const [hasApproval, setHasApproval] = useState<boolean>(false);

  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const validateDates = () => {
    let isValid = true;

    // Reset errors
    setStartDateError("");
    setEndDateError("");

    // Validate start date
    if (!startDate) {
      setStartDateError("Start date is required");
      isValid = false;
    } else if (startDate.isBefore(dayjs(), "day")) {
      setStartDateError("Start date cannot be in the past");
      isValid = false;
    }

    // Validate end date
    if (!endDate) {
      setEndDateError("End date is required");
      isValid = false;
    } else if (startDate && endDate.isBefore(startDate, "day")) {
      setEndDateError("End date must be after start date");
      isValid = false;
    } else if (startDate && endDate.isSame(startDate, "day")) {
      setEndDateError("End date must be after start date");
      isValid = false;
    }

    return isValid;
  };

  const handleReset = () => {
    handleClose();
    setReason("");
    setStartDate(null);
    setEndDate(null);
    setStartDateError("");
    setEndDateError("");
    setHasApproval(false);
  };

  const handleSubmit = () => {
    if (validateDates()) {
      handleConfirm({
        reason,
        startDate: startDate?.toISOString(),
        endDate: endDate?.toISOString(),
        isApproved: hasApproval ? "Yes" : "No",
      });
      handleReset();
    }
  };

  const isFormValid = () => {
    return (
      reason.trim() !== "" &&
      startDate !== null &&
      endDate !== null &&
      hasApproval === true
    ); // Add this check;
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleReset}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: "100%", md: "300px", lg: "450px" },
            height: "auto",
            maxHeight: "80vh !important",
            borderRadius: "12px 0 0 12px",
            position: "fixed",
            bottom: { xs: "29px", sm: "29px", md: "29px", lg: "29px" },
            right: 0,
            left: { xs: 0, sm: 0, md: "auto" },
            top: "20% !important",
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
            overflowY: "auto",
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
              {t("Are_you_sure_defer", { ns: ["AllTickets"] })}
            </Typography>
            <IconButton onClick={handleReset}>
              <CloseIcon />
            </IconButton>
          </Box>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {t("This_procedure_irreversible_defer", { ns: ["AllTickets"] })}
          </Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            {t("confirm_defer", { ns: ["AllTickets"] })}
            <span style={{ color: "red" }}>*</span>
            <Checkbox
              checked={hasApproval}
              onChange={(e) => setHasApproval(e.target.checked)}
              sx={{
                color: "#FF4500",
                "&.Mui-checked": {
                  color: "#FF4500",
                },
              }}
            />
          </Typography>

          <Typography variant="body2" sx={{ mt: 1 }}>
            {t("Do_you_want_to_proceed", { ns: ["AllTickets"] })}
          </Typography>

          {/* Reason TextField */}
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

          {/* Start Date Picker */}
          <DatePicker
            label={
              <>
                {t("Defer_Start_Date", { ns: ["AllTickets"] }) ||
                  "Defer Start Date"}
                <span style={{ color: "red" }}>*</span>
              </>
            }
            value={startDate}
            onChange={(newValue) => {
              setStartDate(newValue);
              setStartDateError("");
            }}
            minDate={dayjs()}
            slotProps={{
              textField: {
                fullWidth: true,
                error: !!startDateError,
                helperText: startDateError,
                inputProps: {
                  readOnly: true,
                },
                sx: { mt: 6 },
              },
            }}
          />

          {/* End Date Picker */}
          <DatePicker
            label={
              <>
                {t("Defer_End_Date", { ns: ["AllTickets"] }) ||
                  "Defer End Date"}
                <span style={{ color: "red" }}>*</span>
              </>
            }
            value={endDate}
            onChange={(newValue) => {
              setEndDate(newValue);
              setEndDateError("");
            }}
            minDate={startDate || dayjs()}
            disabled={!startDate}
            slotProps={{
              textField: {
                fullWidth: true,
                error: !!endDateError,
                helperText: endDateError,
                inputProps: {
                  readOnly: true,
                },
                sx: { mt: 0 },
              },
            }}
          />

          <Box
            sx={{
              display: "flex",
              justifyContent: "right",
              mt: "auto",
              gap: 2,
              pt: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={handleReset}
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
              onClick={handleSubmit}
              sx={{
                backgroundColor: currentThemebutton.background,
                "&:hover": {
                  backgroundColor: currentThemebutton.background,
                },
              }}
              disabled={!isFormValid()}
            >
              {t("Yes_Defer", { ns: ["AllTickets"] })}
            </Button>
          </Box>
        </Box>
      </Drawer>
    </LocalizationProvider>
  );
};

export default DeferTicketModal;
