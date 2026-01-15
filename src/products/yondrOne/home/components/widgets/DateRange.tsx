import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Box } from "@mui/material";

export default function DateRangePicker({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
}: any) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DemoContainer components={["DatePicker", "DatePicker"]}>
        <Box className="custom-date-picker">
          <DatePicker
            label="Start Date"
            value={startDate}
            onChange={(newValue: any) => {
              setStartDate(newValue);
              if (endDate && newValue && newValue.isAfter(endDate)) {
                setEndDate(null);
              }
            }}
          />
          <br></br>
          <DatePicker
            label="End Date"
            value={endDate}
            onChange={(newValue: any) => {
              if (newValue && startDate && newValue.isBefore(startDate)) {
                alert("End date cannot be earlier than the start date");
                return;
              }
              setEndDate(newValue);
            }}
            minDate={startDate}
          />
        </Box>
      </DemoContainer>
    </LocalizationProvider>
  );
}
