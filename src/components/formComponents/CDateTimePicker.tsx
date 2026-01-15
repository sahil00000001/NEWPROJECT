import React, { useEffect, useMemo, useRef } from "react";
import dayjs from "dayjs";
import { Controller } from "react-hook-form";
import { Box, colors } from "@mui/material";
import { DateTimePickerProps } from "./modal/FormsInterface";
import { getUserDateFormat } from "../dateFormat/DateFromat";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import { useSelector } from "react-redux";
import { getTimeZoneAndLocale } from "../../core/utilities/dateTimeUtil";
import { palette } from "../../theme/palette";

const CDatePicker: React.FC<DateTimePickerProps> = ({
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
  ampm = false,
  timezone,
  format,
  isRequired = false,
}) => {
  const paletteColors = palette();
  const sitesData = useSelector((store: any) => store.appState);
  const { timeZone, locale } = useMemo(
    () => getTimeZoneAndLocale(sitesData),
    [sitesData]
  );

  let siteTimezone = timezone ? timezone : timeZone;
  let dateFormat = format
    ? format
    : useMemo(() => getUserDateFormat(locale, true), [locale]);

  const pickerRef = useRef<HTMLDivElement>(null);
  const getNestedError = (errorsObj: any, path: string) => {
    return path.split(".").reduce((acc, part) => acc?.[part], errorsObj);
  };
  const fieldError = getNestedError(errors, name);

  const finalLabel = (
    <>
      {label}
      {isRequired && <span style={{ color: paletteColors.common.red }}>*</span>}
    </>
  );

  return (
    <Box sx={{ display: "flex", gap: 2, width: "100%" }} ref={pickerRef}>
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
        render={({ field }) => {
          useEffect(() => {
            if (autoClearCondition) {
              field.onChange(null);
            }
          }, [autoClearCondition]);

          return (
            <DateTimePicker
              {...field}
              views={views}
              {...(!hideLabel ? { label: finalLabel } : {})}
              format={dateFormat}
              disabled={disabled}
              ampm={ampm}
              timezone={siteTimezone}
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
                      color: colors.red[500],
                      fontSize: "0.75rem",
                      marginLeft: "0",
                      marginTop: "4px",
                      fontWeight: 500,
                    },
                  },
                },
                popper: {
                  sx: {
                    "& .MuiMultiSectionDigitalClock-root .Mui-selected": {
                      backgroundColor: `${paletteColors.primary.main} !important`,
                      color: `${paletteColors.common.white} !important`,
                      fontWeight: "bold",
                      "&:hover": {
                        backgroundColor: `${paletteColors.primary.dark} !important`,
                      },
                    },
                  },
                },
              }}
            />
          );
        }}
      />
    </Box>
  );
};

export default CDatePicker;
