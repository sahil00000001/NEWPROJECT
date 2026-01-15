import React, { useRef } from "react";
import {
  Autocomplete,
  CircularProgress,
  FormControl,
  FormHelperText,
  TextField,
} from "@mui/material";
import { Controller } from "react-hook-form";
import { palette } from "../../theme/palette";

const QAutoComplete: React.FC<any> = ({
  options,
  name,
  label,
  control,
  defaultValues,
  setSearchTerm,
  loading,
  noOptionsText,
  onChange,
  onInputChange,
  getOptionLabel,
  isOptionEqualToValue,
}: any) => {
  const colors = palette();
  const prevInputValueRef = useRef("");

  const handleInputChange = (_: any, value: string) => {
    const defaultValueName = defaultValues?.name;
    if (value !== prevInputValueRef.current && value !== defaultValueName) {
      prevInputValueRef.current = value;
      setSearchTerm(value);
      if (onInputChange) {
        onInputChange(value);
      }
    }
  };

  const findDefaultValue = (defaultValue: any) => {
    if (!defaultValue) return null;
    return (
      options?.find((option: any) =>
        isOptionEqualToValue(option, defaultValue)
      ) || null
    );
  };

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValues}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Autocomplete
            {...field}
            options={options}
            autoComplete
            noOptionsText={noOptionsText}
            getOptionLabel={getOptionLabel}
            isOptionEqualToValue={isOptionEqualToValue}
            value={
              findDefaultValue(field.value) ||
              findDefaultValue(defaultValues) ||
              null
            }
            onInputChange={handleInputChange}
            onChange={(_, selectedOption) => {
              field.onChange(selectedOption);
              if (onChange) {
                onChange(selectedOption);
              }
            }}
            onBlur={() => field.onBlur()}
            loading={loading}
            renderInput={(params) => (
              <TextField
                sx={{
                  "& .MuiFormLabel-root": {
                    color: `${
                      fieldState.error ? colors.error.main : colors.grey[600]
                    } !important`,
                  },
                  "& .Mui-focused": {
                    color: colors.grey[600],
                  },
                  "& .MuiInputBase-root": {
                    background: colors.common.white,
                    borderRadius: "10px",
                    color: colors.grey[600],
                    borderColor: fieldState.error
                      ? colors.error.main
                      : colors.grey[400],
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                  },
                }}
                {...params}
                label={label}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />
          <FormHelperText sx={{ top: "-20px", position: "relative" }}>
            {fieldState?.error?.message}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
};

export default QAutoComplete;
