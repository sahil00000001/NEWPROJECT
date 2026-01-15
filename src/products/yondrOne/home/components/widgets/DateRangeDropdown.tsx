import { useState, useRef } from "react";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import {
  Box,
  MenuItem,
  Select,
  FormControl,
  SelectChangeEvent,
  Button,
} from "@mui/material";
import { useTranslation } from "react-i18next";

export default function DateRangeDropdown({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
}: any) {
  const [open, setOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(startDate);
  const [tempEndDate, setTempEndDate] = useState(endDate);
  const selectRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation(["common", "widgets"]);

  const selectStyle = {
    width: "150px !important",
    "& .MuiSelect-select": {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      height: "40px",
      fontSize: "12px",
    },
    "& .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #e0e0e0",
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #e0e0e0",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      border: "2px solid #e0e0e0",
    },
  };

  const datePickerStyles = {
    "& .MuiInputLabel-root": {
      fontSize: "13px",
    },
    "& .MuiInputBase-input": {
      fontSize: "12px",
    },
  };

  const handleOpen = () => {
    setOpen(true);
    setTempStartDate(startDate);
    setTempEndDate(endDate);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDateChange = (newValue: any, isStartDate: boolean) => {
    if (isStartDate) {
      setTempStartDate(newValue);
      if (tempEndDate && newValue && newValue.isAfter(tempEndDate)) {
        setTempEndDate(null);
      }
    } else {
      if (newValue && tempStartDate && newValue.isBefore(tempStartDate)) {
        alert("End date cannot be earlier than the start date");
        return;
      }
      setTempEndDate(newValue);
    }
  };

  const handleSelectChange = (_event: SelectChangeEvent<string>) => {};

  const formatDateWithShortYear = (date: dayjs.Dayjs) => {
    const formatString = dayjs.Ls[dayjs.locale()].formats.L || "MM/DD/YYYY";
    return date.format(formatString.replace(/Y{4}|Y{2}/g, "YY"));
  };

  const getDateRangeDisplay = () => {
    if (startDate && endDate) {
      return `${formatDateWithShortYear(startDate)} - ${formatDateWithShortYear(
        endDate
      )}`;
    }
    return "Select Date";
  };

  const handleDone = () => {
    setStartDate(tempStartDate);
    setEndDate(tempEndDate);
    handleClose();
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <FormControl fullWidth className="custom-date-picker" ref={selectRef}>
        <Select
          open={open}
          onClose={handleClose}
          onOpen={handleOpen}
          onChange={handleSelectChange}
          displayEmpty
          value=""
          className="date-range"
          sx={selectStyle}
          renderValue={getDateRangeDisplay}
        >
          <MenuItem>
            <Box
              className="maintenance-custom-date-picker"
              onClick={(e) => e.stopPropagation()}
            >
              <DatePicker
                label={t("startDate", { ns: ["widgets"] })}
                value={tempStartDate}
                onChange={(newValue: any) => handleDateChange(newValue, true)}
                className="date-picker"
                slotProps={{
                  textField: {
                    size: "small",
                    margin: "dense",
                    sx: datePickerStyles,
                  },
                  popper: { placement: "bottom-start" },
                }}
              />
              <Box sx={{ my: 2 }} />
              <DatePicker
                label={t("endDate", { ns: ["widgets"] })}
                value={tempEndDate}
                minDate={tempStartDate}
                onChange={(newValue: any) => handleDateChange(newValue, false)}
                className="date-picker"
                slotProps={{
                  textField: {
                    size: "small",
                    margin: "dense",
                    sx: datePickerStyles,
                  },
                  popper: { placement: "bottom-start" },
                }}
              />
              <Box
                sx={{
                  mt: 0.5,
                  mb: -1,
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Button
                  variant="contained"
                  onClick={handleDone}
                  sx={{
                    width: "10%",
                    backgroundColor: "#FA4616",
                    color: "white",
                    "&:hover": {
                      backgroundColor: "red",
                    },
                    padding: "2px 8px",
                    fontSize: "10px",
                  }}
                >
                  {t("apply", { ns: ["widgets"] })}
                </Button>
              </Box>
            </Box>
          </MenuItem>
        </Select>
      </FormControl>
    </LocalizationProvider>
  );
}
