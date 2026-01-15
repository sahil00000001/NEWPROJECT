import React, { useEffect, useMemo, useRef } from "react";
import dayjs from "dayjs";
import { Controller } from "react-hook-form";
import { Box, colors } from "@mui/material";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { DatePickerProps } from "./modal/FormsInterface";
import { useIntl } from "react-intl";
import { getUserDateFormat } from "../dateFormat/DateFromat";
import { useSelector } from "react-redux";
import { getSiteLocale } from "../../core/utilities/dateTimeUtil";

const CDatePicker: React.FC<DatePickerProps> = ({
  name,
  control,
  formData,
  label,
  disabled,
  minDate,
  maxDate,
  backgroundColor,
  errors,
  views,
  autoClearCondition,
  datatestid,
  placeholder,
  size,
  height = "54px",
  hideLabel,
  format,
  rules,
  isRequired = false,
}) => {
  const intl = useIntl();
  const pickerRef = useRef<HTMLDivElement>(null);
  const sitesData = useSelector((store: any) => store.appState);
  const locale = useMemo(() => getSiteLocale(sitesData), [sitesData]);
  let dateFormat = format
    ? format
    : useMemo(() => getUserDateFormat(locale, false), [locale]);

  const getNestedError = (errorsObj: any, path: string) => {
    return path.split(".").reduce((acc, part) => acc?.[part], errorsObj);
  };
  const fieldError = getNestedError(errors, name);

  // Create the final label with red asterisk if required
  const finalLabel = (
    <>
      {label}
      {isRequired && <span style={{ color: "red" }}>*</span>}
    </>
  );

  return (
    <Box sx={{ display: "flex", gap: 2, width: "100%" }} ref={pickerRef}>
      <LocalizationProvider
        dateAdapter={AdapterDayjs}
        adapterLocale={intl.locale}
      >
        <Controller
          name={name}
          control={control}
          defaultValue={
            formData
              ? dayjs.isDayjs(formData[name])
                ? formData[name]
                : dayjs(formData[name])
              : null
          }
          rules={rules}
          render={({ field }) => {
            useEffect(() => {
              if (autoClearCondition) {
                field.onChange(null);
              }
            }, [autoClearCondition]);

            return (
              <DatePicker
                {...field}
                views={views}
                {...(!hideLabel ? { label: finalLabel } : {})} // Use finalLabel instead of label
                format={dateFormat}
                disabled={disabled}
                minDate={minDate || null}
                maxDate={maxDate || null}
                data-testid={datatestid}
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
                    error: !!fieldError,
                    helperText: fieldError?.message,
                    fullWidth: true,
                    size: size ? size : "medium",
                    placeholder: placeholder,
                    InputProps: {
                      readOnly: true,
                      onKeyDown: (e) => e.preventDefault(),
                      sx: {
                        borderRadius: "10px",
                        height: height,
                        background: backgroundColor,
                        "&:hover .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.grey[400],
                        },
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.grey[400],
                        },
                      },
                      inputProps: {
                        onKeyDown: (e) => e.preventDefault(),
                      },
                    },
                    InputLabelProps: {
                      sx: {
                        "&.Mui-focused": {
                          color: colors.grey[600],
                          fontWeight: "500",
                        },
                      },
                    },
                    FormHelperTextProps: {
                      sx: {
                        color: colors.red[500], // Custom error color
                        fontSize: "0.75rem", // Default size; you can increase it if needed
                        marginLeft: "0", // Align with the input
                        marginTop: "4px",
                        fontWeight: 500,
                      },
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
              />
            );
          }}
        />
      </LocalizationProvider>
    </Box>
  );
};

export default CDatePicker;
