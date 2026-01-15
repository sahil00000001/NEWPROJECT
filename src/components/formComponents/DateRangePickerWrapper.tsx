import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Stack } from "@mui/material";
import { Controller } from "react-hook-form";
import dayjs from "dayjs";
import { useState } from "react";
import { useIntl } from "react-intl";
import { t } from "i18next";

export default function DateRangePickerWrapper({
  name,
  control,
  hideLabel,
  customSX,
  // label,
  errors,
  format,
  startLabel,
  endLabel,
}: any) {
  const intl = useIntl();
  const [startFieldFocused, setStartFieldFocused] = useState(false);
  const [endFieldFocused, setEndFieldFocused] = useState(false);

  return (
    <LocalizationProvider
      dateAdapter={AdapterDayjs}
      adapterLocale={intl.locale}
    >
      <DemoContainer components={["DatePicker"]} sx={{ width: "100%" }}>
        <Stack
          direction="row"
          spacing={2}
          sx={{ minHeight: "0px", width: "100%" }}
          alignItems="center"
        >
          <Controller
            name={`${name}.start`}
            control={control}
            defaultValue={null}
            render={({ field }) => (
              <DatePicker
                {...field}
                {...(!hideLabel && startLabel ? { label: startLabel } : {})}
                format={format}
                onChange={(date) => {
                  if (date === null || !dayjs(date).isValid()) {
                    field.onChange(null);
                  } else {
                    field.onChange(dayjs(date));
                  }
                }}
                value={field.value ? dayjs(field.value) : null}
                slotProps={{
                  field: { clearable: true },
                  textField: {
                    size: "small",
                    error: !!errors[name]?.start,
                    helperText: errors[name]?.start?.message,
                    placeholder: startFieldFocused
                      ? format || "DD/MM/YYYY"
                      :  t("fromDate", { ns: "AllTickets" }),
                    onFocus: () => setStartFieldFocused(true),
                    onBlur: () => setStartFieldFocused(false),
                    fullWidth: true,
                    InputProps: {
                      readOnly: true,
                      sx: {
                        fontSize: "16px",
                        height: "45px",
                        backgroundColor: "#fff",
                        borderRadius: "12px",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#ccc",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#ccc",
                        },
                      },
                    },
                    InputLabelProps: {
                      sx: {
                        "&.Mui-focused": {
                          color: "#666",
                          fontWeight: "500",
                        },
                      },
                    },
                    sx: {
                      width: "100%",
                      ...customSX,
                    },
                  },
                  ...Object.fromEntries(
                    [
                      "actionBar",
                      "layout",
                      "paper",
                      "popper",
                      "toolbar",
                      "tabs",
                    ].map((slot) => [slot, {}])
                  ),
                }}
                sx={{ width: "100%" }}
              />
            )}
          />

          <Controller
            name={`${name}.end`}
            control={control}
            defaultValue={null}
            render={({ field }) => (
              <DatePicker
                {...field}
                {...(!hideLabel && endLabel ? { label: endLabel } : {})}
                format={format}
                onChange={(date) => {
                  if (date === null || !dayjs(date).isValid()) {
                    field.onChange(null);
                  } else {
                    field.onChange(dayjs(date));
                  }
                }}
                value={field.value ? dayjs(field.value) : null}
                slotProps={{
                  field: { clearable: true },
                  textField: {
                    size: "small",
                    error: !!errors[name]?.end,
                    helperText: errors[name]?.end?.message,
                    placeholder: endFieldFocused
                      ? format || "DD/MM/YYYY"
                      : t("toDate", { ns: "AllTickets" }),
                    onFocus: () => setEndFieldFocused(true),
                    onBlur: () => setEndFieldFocused(false),
                    fullWidth: true,
                    InputProps: {
                      readOnly: true,
                      sx: {
                        fontSize: "16px",
                        height: "45px",
                        backgroundColor: "#fff",
                        borderRadius: "12px",
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#ccc",
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#ccc",
                        },
                      },
                    },
                    InputLabelProps: {
                      sx: {
                        "&.Mui-focused": {
                          color: "#666",
                          fontWeight: "500",
                        },
                      },
                    },
                    sx: {
                      width: "100%",
                      ...customSX,
                    },
                  },
                  ...Object.fromEntries(
                    [
                      "actionBar",
                      "layout",
                      "paper",
                      "popper",
                      "toolbar",
                      "tabs",
                    ].map((slot) => [slot, {}])
                  ),
                }}
                sx={{ width: "100%" }}
              />
            )}
          />
        </Stack>
      </DemoContainer>
    </LocalizationProvider>
  );
}
